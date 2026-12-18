// Launched via wscript.exe (GUI subsystem) so Windows Task Scheduler runs git pull
// without flashing a console window, while preserving git's exit code.
var args = WScript.Arguments;
if (args.length < 2) {
    WScript.Quit(1);
}

var gitExe = args(0);
var checkout = args(1);
var shell = new ActiveXObject("WScript.Shell");
var env = shell.Environment("Process");
env("GIT_TERMINAL_PROMPT") = "0";
env("GIT_SSH_COMMAND") = "ssh -o BatchMode=yes -o ConnectTimeout=20";

var cmd = '"' + gitExe + '" -C "' + checkout + '" -c credential.interactive=false -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=20 pull --ff-only';
WScript.Quit(shell.Run(cmd, 0, true));
