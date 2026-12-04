// Essential Knob Studio - Native Messaging Host Launcher (Windows .NET)
// Launched directly by Chrome / Opera / Edge / Brave without cmd.exe wrapper.
// Ensures http://127.0.0.1:8000 is running by spawning .venv\Scripts\pythonw.exe desktop\app.py
// via WMI Win32_Process.Create (ShowWindow=0) so it survives browser exit / Job Objects.

using System;
using System.Diagnostics;
using System.IO;
using System.Management;
using System.Net;
using System.Text;
using System.Threading;

namespace EssentialKnobHost
{
    internal static class Program
    {
        private const string StatusUrl = "http://127.0.0.1:8000/api/status";
        private static string _logPath;

        private static void Log(string msg)
        {
            try
            {
                if (string.IsNullOrEmpty(_logPath)) return;
                string dir = Path.GetDirectoryName(_logPath);
                if (!Directory.Exists(dir)) Directory.CreateDirectory(dir);
                File.AppendAllText(
                    _logPath,
                    string.Format("[{0:yyyy-MM-dd HH:mm:ss.fff}] [exe] {1}\r\n", DateTime.Now, msg),
                    Encoding.UTF8
                );
            }
            catch
            {
            }
        }

        private static string ReadNativeMessage()
        {
            Stream stdin = Console.OpenStandardInput();
            byte[] lenBuf = new byte[4];
            int read = 0;
            while (read < 4)
            {
                int n = stdin.Read(lenBuf, read, 4 - read);
                if (n <= 0) return null;
                read += n;
            }
            uint msgLen = BitConverter.ToUInt32(lenBuf, 0);
            if (msgLen == 0 || msgLen > 1024 * 1024) return null;

            byte[] payload = new byte[msgLen];
            uint total = 0;
            while (total < msgLen)
            {
                int n = stdin.Read(payload, (int)total, (int)(msgLen - total));
                if (n <= 0) return null;
                total += (uint)n;
            }
            return Encoding.UTF8.GetString(payload);
        }

        private static void SendNativeMessage(string json)
        {
            byte[] bytes = Encoding.UTF8.GetBytes(json);
            byte[] lenBytes = BitConverter.GetBytes((uint)bytes.Length);
            Stream stdout = Console.OpenStandardOutput();
            stdout.Write(lenBytes, 0, 4);
            stdout.Write(bytes, 0, bytes.Length);
            stdout.Flush();
        }

        private static bool IsBackendOnline(int timeoutMs)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(StatusUrl);
                req.Method = "GET";
                req.Timeout = timeoutMs;
                req.ReadWriteTimeout = timeoutMs;
                req.Proxy = null;
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    return (int)resp.StatusCode == 200;
                }
            }
            catch
            {
                return false;
            }
        }

        private static string ResolvePythonw(string rootDir)
        {
            string[] candidates = new[]
            {
                Path.Combine(rootDir, ".venv", "Scripts", "pythonw.exe"),
                Path.Combine(rootDir, ".venv", "Scripts", "python.exe"),
                "pythonw.exe",
                "python.exe"
            };
            foreach (string c in candidates)
            {
                if (Path.IsPathRooted(c))
                {
                    if (File.Exists(c)) return c;
                }
                else
                {
                    return c;
                }
            }
            return "pythonw.exe";
        }

        private static int SpawnViaWmi(string exePath, string args, string cwd, out uint pid)
        {
            pid = 0;
            using (var startupClass = new ManagementClass(@"\\.\root\cimv2:Win32_ProcessStartup"))
            using (var startupInfo = startupClass.CreateInstance())
            using (var processClass = new ManagementClass(@"\\.\root\cimv2:Win32_Process"))
            using (var inParams = processClass.GetMethodParameters("Create"))
            {
                startupInfo["ShowWindow"] = (ushort)0;
                inParams["CommandLine"] = string.Format("\"{0}\" \"{1}\"", exePath, args);
                inParams["CurrentDirectory"] = cwd;
                inParams["ProcessStartupInformation"] = startupInfo;

                using (var outParams = processClass.InvokeMethod("Create", inParams, null))
                {
                    uint ret = Convert.ToUInt32(outParams["ReturnValue"]);
                    if (outParams["ProcessId"] != null)
                    {
                        pid = Convert.ToUInt32(outParams["ProcessId"]);
                    }
                    return (int)ret;
                }
            }
        }

        private static bool SpawnFallbackProcess(string exePath, string appPy, string cwd)
        {
            var psi = new ProcessStartInfo
            {
                FileName = exePath,
                Arguments = string.Format("\"{0}\"", appPy),
                WorkingDirectory = cwd,
                UseShellExecute = false,
                CreateNoWindow = true,
                WindowStyle = ProcessWindowStyle.Hidden
            };
            Process p = Process.Start(psi);
            return p != null;
        }

        private static string EscapeJson(string s)
        {
            if (s == null) return "";
            return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", "").Replace("\n", " ");
        }

        [STAThread]
        private static int Main(string[] args)
        {
            string hostDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\');
            string desktopDir = Directory.GetParent(hostDir).FullName;
            string rootDir = Directory.GetParent(desktopDir).FullName;
            string dataDir = Path.Combine(desktopDir, "data");
            string appPy = Path.Combine(desktopDir, "app.py");
            _logPath = Path.Combine(dataDir, "native_host.log");

            Log("Invoked args=" + string.Join(" ", args));

            string rawMsg = ReadNativeMessage();
            if (rawMsg == null)
            {
                Log("No stdin message received (EOF)");
                return 0;
            }
            Log("Received: " + rawMsg);

            if (IsBackendOnline(450))
            {
                string alreadyJson = "{\"ok\":true,\"started\":false,\"detail\":\"already_running\",\"url\":\"http://127.0.0.1:8000\"}";
                Log("Respond: " + alreadyJson);
                SendNativeMessage(alreadyJson);
                return 0;
            }

            bool createdNew;
            using (var mutex = new Mutex(false, "Local\\EssentialKnobBackendStartMutex", out createdNew))
            {
                bool locked = false;
                try
                {
                    try
                    {
                        locked = mutex.WaitOne(TimeSpan.FromSeconds(10));
                    }
                    catch (AbandonedMutexException)
                    {
                        locked = true;
                    }

                    if (IsBackendOnline(450))
                    {
                        string alreadyJson = "{\"ok\":true,\"started\":false,\"detail\":\"already_running\",\"url\":\"http://127.0.0.1:8000\"}";
                        Log("Respond after mutex: " + alreadyJson);
                        SendNativeMessage(alreadyJson);
                        return 0;
                    }

                    string pyExe = ResolvePythonw(rootDir);
                    string spawnMode = "wmi";
                    try
                    {
                        uint pid;
                        int ret = SpawnViaWmi(pyExe, appPy, rootDir, out pid);
                        if (ret != 0)
                        {
                            throw new Exception("Win32_Process.Create returned code " + ret);
                        }
                        Log(string.Format("Spawned backend via WMI pid={0}", pid));
                    }
                    catch (Exception wmiEx)
                    {
                        Log("WMI spawn failed, falling back to Process.Start: " + wmiEx.Message);
                        spawnMode = "process";
                        try
                        {
                            SpawnFallbackProcess(pyExe, appPy, rootDir);
                            Log("Spawned backend via Process.Start fallback");
                        }
                        catch (Exception procEx)
                        {
                            string failJson = string.Format(
                                "{{\"ok\":false,\"started\":false,\"detail\":\"spawn_failed: {0}\",\"url\":\"http://127.0.0.1:8000\"}}",
                                EscapeJson(procEx.Message)
                            );
                            Log("Respond failure: " + failJson);
                            SendNativeMessage(failJson);
                            return 0;
                        }
                    }

                    Stopwatch sw = Stopwatch.StartNew();
                    while (sw.ElapsedMilliseconds < 10000)
                    {
                        if (IsBackendOnline(400))
                        {
                            string okJson = string.Format(
                                "{{\"ok\":true,\"started\":true,\"detail\":\"started:{0}\",\"url\":\"http://127.0.0.1:8000\"}}",
                                spawnMode
                            );
                            Log("Respond success: " + okJson);
                            SendNativeMessage(okJson);
                            return 0;
                        }
                        Thread.Sleep(150);
                    }

                    string timeoutJson = "{\"ok\":false,\"started\":true,\"detail\":\"startup_timeout_check_backend_log\",\"url\":\"http://127.0.0.1:8000\"}";
                    Log("Respond timeout: " + timeoutJson);
                    SendNativeMessage(timeoutJson);
                    return 0;
                }
                finally
                {
                    if (locked)
                    {
                        try { mutex.ReleaseMutex(); } catch { }
                    }
                }
            }
        }
    }
}
