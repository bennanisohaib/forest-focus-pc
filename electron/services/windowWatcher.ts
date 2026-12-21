import { execFile, spawn, type ChildProcessWithoutNullStreams } from 'child_process';
import { logger } from './logger';

export interface ActiveWindowInfo {
  processName: string;
  windowTitle: string;
}

const HELPER_SCRIPT = `
Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;
public class ForestWinAPI {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
}
"@ -ErrorAction SilentlyContinue

while ($true) {
  $cmd = [Console]::In.ReadLine()
  if ($null -eq $cmd -or $cmd -eq 'EXIT') { break }
  if ($cmd -eq 'POLL') {
    $hwnd = [ForestWinAPI]::GetForegroundWindow()
    if ($hwnd -eq [IntPtr]::Zero) {
      [Console]::Out.WriteLine('null')
      continue
    }
    $procId = 0
    [ForestWinAPI]::GetWindowThreadProcessId($hwnd, [ref]$procId) | Out-Null
    $len = [Math]::Min(512, [Math]::Max(1, [ForestWinAPI]::GetWindowTextLength($hwnd) + 1))
    $sb = New-Object System.Text.StringBuilder $len
    [ForestWinAPI]::GetWindowText($hwnd, $sb, $len) | Out-Null
    $p = Get-Process -Id $procId -ErrorAction SilentlyContinue
    if ($null -ne $p) {
      $obj = @{ processName = $p.ProcessName; windowTitle = $sb.ToString() } | ConvertTo-Json -Compress
      [Console]::Out.WriteLine($obj)
    } else {
      [Console]::Out.WriteLine('null')
    }
  }
  elseif ($cmd -eq 'LIST') {
    $list = Get-Process | Where-Object { $_.MainWindowTitle -ne '' } | Select-Object -Unique ProcessName, MainWindowTitle | ForEach-Object { @{ processName = $_.ProcessName; windowTitle = $_.MainWindowTitle } }
    if ($null -eq $list) { [Console]::Out.WriteLine('[]') }
    else { [Console]::Out.WriteLine(($list | ConvertTo-Json -Compress)) }
  }
}
`;

export class WindowWatcherService {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private buffer = '';
  private pending: Array<{ resolve: (line: string) => void; timer: NodeJS.Timeout }> = [];
  private restartCount = 0;
  private readonly maxRestarts = 3;
  private disposed = false;

  getStatus(): { running: boolean; restarts: number } {
    return { running: this.proc !== null, restarts: this.restartCount };
  }

  private ensureStarted(): boolean {
    if (process.platform !== 'win32' || this.disposed) return false;
    if (this.proc) return true;
    if (this.restartCount >= this.maxRestarts) return false;

    try {
      const child = spawn(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', HELPER_SCRIPT],
        { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] },
      );

      child.stdout.setEncoding('utf-8');
      child.stdout.on('data', (chunk: string) => {
        this.buffer += chunk;
        let idx = this.buffer.indexOf('\n');
        while (idx !== -1) {
          const line = this.buffer.slice(0, idx).trim();
          this.buffer = this.buffer.slice(idx + 1);
          const waiter = this.pending.shift();
          if (waiter) {
            clearTimeout(waiter.timer);
            waiter.resolve(line);
          }
          idx = this.buffer.indexOf('\n');
        }
      });

      child.on('exit', (code) => {
        this.proc = null;
        this.flushPending('null');
        if (!this.disposed) {
          this.restartCount += 1;
          logger.warn('Window watcher helper exited', { code, restarts: this.restartCount });
        }
      });

      child.on('error', () => {
        this.proc = null;
        this.flushPending('null');
      });

      this.proc = child;
      return true;
    } catch (err) {
      logger.error('Failed to spawn window watcher helper', {
        error: err instanceof Error ? err.message : 'unknown',
      });
      return false;
    }
  }

  private flushPending(fallback: string): void {
    while (this.pending.length > 0) {
      const waiter = this.pending.shift()!;
      clearTimeout(waiter.timer);
      waiter.resolve(fallback);
    }
  }

  private sendCommand(command: 'POLL' | 'LIST', timeoutMs: number): Promise<string> {
    if (!this.ensureStarted() || !this.proc) return Promise.resolve(command === 'LIST' ? '[]' : 'null');
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        const idx = this.pending.findIndex((p) => p.resolve === resolve);
        if (idx !== -1) this.pending.splice(idx, 1);
        resolve(command === 'LIST' ? '[]' : 'null');
      }, timeoutMs);
      this.pending.push({ resolve, timer });
      try {
        this.proc!.stdin.write(`${command}\n`);
      } catch {
        clearTimeout(timer);
        resolve(command === 'LIST' ? '[]' : 'null');
      }
    });
  }

  private getLinuxActiveWindow(): Promise<ActiveWindowInfo | null> {
    return new Promise((resolve) => {
      execFile('xdotool', ['getactivewindow', 'getwindowname'], { timeout: 1500 }, (err, titleOut) => {
        if (err) {
          resolve(null);
          return;
        }
        const windowTitle = titleOut.trim().slice(0, 512);
        execFile('xdotool', ['getactivewindow', 'getwindowpid'], { timeout: 1500 }, (pidErr, pidOut) => {
          const pid = pidOut.trim();
          if (pidErr || !pid) {
            resolve({ processName: 'unknown', windowTitle });
            return;
          }
          execFile('ps', ['-p', pid, '-o', 'comm='], { timeout: 1500 }, (psErr, commOut) => {
            resolve({
              processName: psErr ? 'unknown' : commOut.trim().slice(0, 120) || 'unknown',
              windowTitle,
            });
          });
        });
      });
    });
  }

  async getActiveWindow(): Promise<ActiveWindowInfo | null> {
    if (process.platform === 'linux') {
      return this.getLinuxActiveWindow();
    }
    const line = await this.sendCommand('POLL', 2500);
    if (!line || line === 'null') return null;
    try {
      const parsed = JSON.parse(line) as Partial<ActiveWindowInfo>;
      if (typeof parsed.processName !== 'string' || !parsed.processName.trim()) return null;
      return {
        processName: parsed.processName.slice(0, 120),
        windowTitle: typeof parsed.windowTitle === 'string' ? parsed.windowTitle.slice(0, 512) : '',
      };
    } catch {
      return null;
    }
  }

  async listRunningApps(): Promise<ActiveWindowInfo[]> {
    const line = await this.sendCommand('LIST', 3500);
    if (!line) return [];
    try {
      const parsed = JSON.parse(line) as ActiveWindowInfo | ActiveWindowInfo[];
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      return arr
        .filter((a) => a && typeof a.processName === 'string')
        .map((a) => ({
          processName: a.processName.slice(0, 120),
          windowTitle: typeof a.windowTitle === 'string' ? a.windowTitle.slice(0, 200) : '',
        }));
    } catch {
      return [];
    }
  }

  dispose(): void {
    this.disposed = true;
    this.flushPending('null');
    if (this.proc) {
      try {
        this.proc.stdin.write('EXIT\n');
        this.proc.kill();
      } catch {
        // Ignore teardown race.
      }
      this.proc = null;
    }
  }
}

export const windowWatcher = new WindowWatcherService();
