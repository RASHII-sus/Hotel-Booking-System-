using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Threading;
using System.Windows.Forms;

namespace GrandHorizonLauncher
{
    static class Program
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new LauncherForm());
        }
    }

    public class LauncherForm : Form
    {
        private const string AppUrl = "http://127.0.0.1:5000";
        private const string HealthUrl = "http://127.0.0.1:5000/api/health";

        private readonly string _rootDir;
        private readonly string _backendDir;
        private readonly string _frontendDir;

        private Label _statusLabel;
        private TextBox _logBox;
        private Button _openBtn;
        private Button _restartBtn;
        private Button _stopBtn;

        private Process _serverProcess;
        private bool _ownsServer;
        private volatile bool _closing;

        public LauncherForm()
        {
            _rootDir = ResolveProjectRoot();
            _backendDir = Path.Combine(_rootDir, "backend");
            _frontendDir = Path.Combine(_rootDir, "frontend");

            InitializeUi();
            this.Shown += delegate { StartSequenceAsync(); };
            this.FormClosing += OnFormClosing;
        }

        private static string ResolveProjectRoot()
        {
            string dir = AppDomain.CurrentDomain.BaseDirectory;
            for (int i = 0; i < 4; i++)
            {
                if (File.Exists(Path.Combine(dir, "backend", "run.py")))
                {
                    return dir;
                }
                DirectoryInfo parent = Directory.GetParent(dir.TrimEnd(Path.DirectorySeparatorChar));
                if (parent == null) break;
                dir = parent.FullName;
            }
            return AppDomain.CurrentDomain.BaseDirectory;
        }

        private void InitializeUi()
        {
            this.Text = "Grand Horizon — Hotel Booking System";
            this.ClientSize = new Size(580, 390);
            this.FormBorderStyle = FormBorderStyle.FixedSingle;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = Color.FromArgb(246, 244, 239);
            this.Font = new Font("Segoe UI", 9.5f);

            Panel header = new Panel();
            header.Dock = DockStyle.Top;
            header.Height = 74;
            header.BackColor = Color.FromArgb(19, 27, 43);
            header.Padding = new Padding(20, 14, 20, 14);

            Label title = new Label();
            title.Text = "Grand Horizon Hotel";
            title.ForeColor = Color.White;
            title.Font = new Font("Segoe UI", 14f, FontStyle.Bold);
            title.AutoSize = true;
            title.Location = new Point(20, 12);

            Label subtitle = new Label();
            subtitle.Text = "Hospitality Management Launcher  ·  " + AppUrl;
            subtitle.ForeColor = Color.FromArgb(215, 163, 84);
            subtitle.Font = new Font("Segoe UI", 9f, FontStyle.Regular);
            subtitle.AutoSize = true;
            subtitle.Location = new Point(22, 41);

            header.Controls.Add(title);
            header.Controls.Add(subtitle);

            _statusLabel = new Label();
            _statusLabel.Text = "Initializing launcher...";
            _statusLabel.Location = new Point(20, 90);
            _statusLabel.Size = new Size(540, 24);
            _statusLabel.Font = new Font("Segoe UI", 9.5f, FontStyle.Bold);
            _statusLabel.ForeColor = Color.FromArgb(23, 32, 51);

            _logBox = new TextBox();
            _logBox.Multiline = true;
            _logBox.ReadOnly = true;
            _logBox.ScrollBars = ScrollBars.Vertical;
            _logBox.BackColor = Color.FromArgb(19, 27, 43);
            _logBox.ForeColor = Color.FromArgb(224, 231, 241);
            _logBox.BorderStyle = BorderStyle.FixedSingle;
            _logBox.Font = new Font("Consolas", 8.75f);
            _logBox.Location = new Point(20, 122);
            _logBox.Size = new Size(540, 198);

            _openBtn = new Button();
            _openBtn.Text = "Open in Browser";
            _openBtn.Enabled = false;
            _openBtn.Size = new Size(148, 36);
            _openBtn.Location = new Point(20, 336);
            _openBtn.BackColor = Color.FromArgb(198, 146, 68);
            _openBtn.ForeColor = Color.White;
            _openBtn.FlatStyle = FlatStyle.Flat;
            _openBtn.FlatAppearance.BorderSize = 0;
            _openBtn.Font = new Font("Segoe UI", 9.5f, FontStyle.Bold);
            _openBtn.Click += delegate { OpenBrowser(); };

            _restartBtn = new Button();
            _restartBtn.Text = "Restart Server";
            _restartBtn.Enabled = false;
            _restartBtn.Size = new Size(130, 36);
            _restartBtn.Location = new Point(178, 336);
            _restartBtn.BackColor = Color.White;
            _restartBtn.ForeColor = Color.FromArgb(23, 32, 51);
            _restartBtn.FlatStyle = FlatStyle.Flat;
            _restartBtn.Click += delegate
            {
                StopOwnedServer();
                StartSequenceAsync();
            };

            _stopBtn = new Button();
            _stopBtn.Text = "Stop & Exit";
            _stopBtn.Size = new Size(124, 36);
            _stopBtn.Location = new Point(436, 336);
            _stopBtn.BackColor = Color.FromArgb(185, 56, 47);
            _stopBtn.ForeColor = Color.White;
            _stopBtn.FlatStyle = FlatStyle.Flat;
            _stopBtn.FlatAppearance.BorderSize = 0;
            _stopBtn.Font = new Font("Segoe UI", 9.5f, FontStyle.Bold);
            _stopBtn.Click += delegate { this.Close(); };

            this.Controls.Add(header);
            this.Controls.Add(_statusLabel);
            this.Controls.Add(_logBox);
            this.Controls.Add(_openBtn);
            this.Controls.Add(_restartBtn);
            this.Controls.Add(_stopBtn);
        }

        private void StartSequenceAsync()
        {
            Thread worker = new Thread(new ThreadStart(RunStartupSequence));
            worker.IsBackground = true;
            worker.Start();
        }

        private void RunStartupSequence()
        {
            if (!File.Exists(Path.Combine(_backendDir, "run.py")))
            {
                SetStatus("Error: backend\\run.py not found in " + _rootDir, true);
                AppendLog("[ERROR] Could not locate backend\\run.py");
                return;
            }

            if (IsServerHealthy())
            {
                _ownsServer = false;
                AppendLog("[INFO] Existing server detected at " + AppUrl);
                SetStatus("Connected to running server at " + AppUrl, false);
                EnableReadyButtons();
                OpenBrowser();
                return;
            }

            string distIndex = Path.Combine(_frontendDir, "dist", "index.html");
            if (!File.Exists(distIndex))
            {
                SetStatus("Building React frontend bundle...", false);
                AppendLog("[INFO] frontend\\dist\\index.html missing. Running npm run build...");
                if (!BuildFrontend())
                {
                    SetStatus("Frontend build failed. Check logs below.", true);
                    return;
                }
            }

            SetStatus("Starting Python Flask server...", false);
            AppendLog("[INFO] Launching python run.py in " + _backendDir);

            try
            {
                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = "python";
                psi.Arguments = "run.py";
                psi.WorkingDirectory = _backendDir;
                psi.UseShellExecute = false;
                psi.CreateNoWindow = true;
                psi.RedirectStandardOutput = true;
                psi.RedirectStandardError = true;

                _serverProcess = new Process();
                _serverProcess.StartInfo = psi;
                _serverProcess.EnableRaisingEvents = true;
                _serverProcess.OutputDataReceived += delegate(object s, DataReceivedEventArgs ev)
                {
                    if (!string.IsNullOrEmpty(ev.Data)) AppendLog(ev.Data);
                };
                _serverProcess.ErrorDataReceived += delegate(object s, DataReceivedEventArgs ev)
                {
                    if (!string.IsNullOrEmpty(ev.Data)) AppendLog(ev.Data);
                };

                _serverProcess.Start();
                _serverProcess.BeginOutputReadLine();
                _serverProcess.BeginErrorReadLine();
                _ownsServer = true;
            }
            catch (Exception ex)
            {
                SetStatus("Failed to start Python: " + ex.Message, true);
                AppendLog("[ERROR] " + ex.Message);
                return;
            }

            for (int i = 0; i < 30; i++)
            {
                if (_closing) return;
                if (_serverProcess != null && _serverProcess.HasExited)
                {
                    SetStatus("Server exited unexpectedly (code " + _serverProcess.ExitCode + ").", true);
                    return;
                }
                if (IsServerHealthy())
                {
                    SetStatus("Running on " + AppUrl + " (close window to stop)", false);
                    EnableReadyButtons();
                    OpenBrowser();
                    return;
                }
                Thread.Sleep(500);
            }

            SetStatus("Server timed out waiting for /api/health.", true);
            AppendLog("[ERROR] Timed out waiting for Flask health endpoint.");
        }

        private bool BuildFrontend()
        {
            try
            {
                if (!Directory.Exists(Path.Combine(_frontendDir, "node_modules")))
                {
                    AppendLog("[INFO] Installing npm dependencies...");
                    if (RunShellCommand("cmd.exe", "/c npm install", _frontendDir) != 0) return false;
                }
                return RunShellCommand("cmd.exe", "/c npm run build", _frontendDir) == 0;
            }
            catch (Exception ex)
            {
                AppendLog("[ERROR] Frontend build exception: " + ex.Message);
                return false;
            }
        }

        private int RunShellCommand(string fileName, string args, string workingDir)
        {
            ProcessStartInfo psi = new ProcessStartInfo(fileName, args);
            psi.WorkingDirectory = workingDir;
            psi.UseShellExecute = false;
            psi.CreateNoWindow = true;
            psi.RedirectStandardOutput = true;
            psi.RedirectStandardError = true;
            using (Process p = Process.Start(psi))
            {
                p.OutputDataReceived += delegate(object s, DataReceivedEventArgs ev)
                {
                    if (!string.IsNullOrEmpty(ev.Data)) AppendLog(ev.Data);
                };
                p.ErrorDataReceived += delegate(object s, DataReceivedEventArgs ev)
                {
                    if (!string.IsNullOrEmpty(ev.Data)) AppendLog(ev.Data);
                };
                p.BeginOutputReadLine();
                p.BeginErrorReadLine();
                p.WaitForExit();
                return p.ExitCode;
            }
        }

        private static bool IsServerHealthy()
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(HealthUrl);
                req.Method = "GET";
                req.Timeout = 1200;
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    return resp.StatusCode == HttpStatusCode.OK;
                }
            }
            catch
            {
                return false;
            }
        }

        private void OpenBrowser()
        {
            try
            {
                Process.Start(new ProcessStartInfo(AppUrl) { UseShellExecute = true });
            }
            catch (Exception ex)
            {
                AppendLog("[WARN] Could not launch browser: " + ex.Message);
            }
        }

        private void SetStatus(string text, bool isError)
        {
            if (this.IsDisposed) return;
            if (this.InvokeRequired)
            {
                try { this.BeginInvoke(new Action(delegate { SetStatus(text, isError); })); } catch { }
                return;
            }
            _statusLabel.Text = text;
            _statusLabel.ForeColor = isError ? Color.FromArgb(185, 56, 47) : Color.FromArgb(22, 121, 76);
        }

        private void EnableReadyButtons()
        {
            if (this.IsDisposed) return;
            if (this.InvokeRequired)
            {
                try { this.BeginInvoke(new Action(EnableReadyButtons)); } catch { }
                return;
            }
            _openBtn.Enabled = true;
            _restartBtn.Enabled = _ownsServer;
        }

        private void AppendLog(string line)
        {
            if (this.IsDisposed) return;
            if (this.InvokeRequired)
            {
                try { this.BeginInvoke(new Action(delegate { AppendLog(line); })); } catch { }
                return;
            }
            _logBox.AppendText(line + Environment.NewLine);
        }

        private void OnFormClosing(object sender, FormClosingEventArgs e)
        {
            _closing = true;
            StopOwnedServer();
        }

        private void StopOwnedServer()
        {
            if (_ownsServer && _serverProcess != null)
            {
                try
                {
                    if (!_serverProcess.HasExited)
                    {
                        _serverProcess.Kill();
                        _serverProcess.WaitForExit(2000);
                    }
                }
                catch { }
                finally
                {
                    _serverProcess.Dispose();
                    _serverProcess = null;
                    _ownsServer = false;
                }
            }
        }
    }
}
