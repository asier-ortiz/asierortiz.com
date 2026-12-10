---
title: "Every Name, No Content: Building a Tool for a Server I Never Saw"
seoTitle: "Every Name, No Content: a File Server I Never Saw"
description: "How I matched a renewable energy developer's PVsyst reports to the plant layouts they were simulated from without ever seeing the server they live on: a copy of the whole folder tree with every file emptied, the problems that copy could not reproduce, and a launcher for people who don't run scripts."
pubDate: "2026-12-10"
image: "../../assets/blog/every-name-no-content.png"
tags: ["python", "data-engineering", "reliability"]
author: "Asier Ortiz"
draft: false
---

A renewable energy developer kept its solar projects on a Windows file server. Each plant goes through years of design work, and the server held the trail: PVsyst reports that estimate how much energy a design will produce, and KML or KMZ layouts that draw that design on the map, across numbered revisions and design alternatives. No index linked a report to the layout it had been simulated from; the only connection between them was in their names. The developer needed that connection for a few hundred reports and several thousand layout files, and the job had been planned as manual work for the GIS team.

I never saw that server. Its files could not leave the client, there were many gigabytes of them, and I had no remote access of any kind. Everything that happened on their side happened on video calls, with their people at the keyboard. This article is about how the tool got built and tested anyway: what a copy of the data could and could not tell me, and what it took to hand the tool over to machines I would never touch.

The tool is Python: a matcher built on regular expressions and token rules, a Streamlit interface and a launcher for Windows. The snippets below were written for this article to illustrate each point; they are not the tool's code.

---

## A Sample of Complete Files

When the work reached me, the client and the GIS team had been working from a sample: a few projects copied in full, every report and every layout, on the assumption that the rest of the server followed the same conventions.

The rest of the server did not, and for this problem a sample was the wrong kind of data. Pairing a report with its layout uses nothing inside either file, only their names: the project name in the report's file name, the revision and alternative it carries, the folders the layout sits in. The hard cases of a matching problem live in how those names vary across every project, saved over years.

Across reports and layouts, a revision might appear as `Rev04`, `PRO_Rev05` or `Rev06_1`; an alternative as `Alt2`, `AltB` or `Alternativa 3`; a sub-area as `A1`, `Área 1`, `Zona 3` or `Cluster 1`. Some names carried the plant's power rating, some revisions held numbered variants, and superseded layouts sat in `OLD` folders next to the current ones. A few complete projects show some of this. They cannot show how much of it there is or which combinations occur, and those are exactly the questions the rules have to answer.

---

## Every Name, No Content

So I asked for the opposite trade: every name on the server, with nothing behind it. Windows ships a tool that does exactly that. `robocopy`, its built-in copy utility, has a `/CREATE` option that copies a directory tree and creates every file in it with zero length. In its simplest form:

```bat
robocopy "\\fileserver\projects" "D:\projects-copy" /E /CREATE
```

`/E` takes every subfolder, empty ones included. The result has the shape of the original, with the same folders, names and extensions, and none of the content. They ran it themselves against the network share, on a call, following the steps as I gave them, and many gigabytes of reports and layouts became a folder that weighed next to nothing.

Zero-length files were enough because the matcher never opens a report or a layout. It reads the list of reports from a CSV produced by an earlier extraction, and it reads layout names and folder paths from the file system. For everything the matching does, a copy that is faithful in names and paths is as good as the original. The only feature that touches file contents is the export that zips the chosen layouts, and on the copy it produced a ZIP of empty files with the right structure, which was all a test of it needed.

With the copy on my disk, a change to the rules could run against every name on the server in seconds, and the rules grew against the real spread: lettered alternatives, sub-areas, variants inside a revision. The first version, written against the sample, leaned on embedding models and a small local language model; with every name in view, they turned out not to be needed, and rules replaced them. For a single report, the result looks like this, simplified and with invented names:

```text
Report: Llano Verde_Alt2_Rev05.pdf

[EXACT - Rev05 Alt2]   Llano Verde\Layout\LV_Alt2_Rev05.kmz
[INFO - Rev05 Alt1]    Llano Verde\Layout\LV_Alt1_Rev05.kmz
[CLOSE - Rev04 ±1]     Llano Verde\Layout\LV_Alt2_Rev04.kmz
[NO MATCH]             Llano Verde\Layout\LV_general.kmz
```

The project name in the report leads to the project's folder, and every layout under it becomes a candidate unless it sits in an `OLD` or backup folder. Each candidate is labelled by comparing its name with the report's. The first has the same revision and alternative, the second the right revision for another alternative, and the third is one revision behind; a revision three or more apart would read FAR, and the last layout has no revision to compare at all. The ZIP export takes the candidate with the best label. A chart of those labels over a full run was the closest thing the tool had to an evaluation.

---

## What the Copy Could Not Carry

A copy that is faithful in names and paths still runs on my machine. It has none of the server's operating system, network or permissions, and each of those produced problems the copy could not have shown. One problem went the other way and surfaced only on the copy.

### The same name in two spellings

One top-level folder had an accented capital letter in its name, and a filter meant to exclude that folder from the results kept letting it through. The name on disk and the name in the filter spelled the letter differently: one as the single precomposed character `Ó`, the other as a plain `O` followed by a combining accent. Both render identically, and string comparison treats them as different strings:

```python
import unicodedata

def same_name(a: str, b: str) -> bool:
    return unicodedata.normalize("NFC", a) == unicodedata.normalize("NFC", b)

precomposed = "\u00d3"   # Ó as a single code point
decomposed = "O\u0301"   # O followed by a combining acute accent

precomposed == decomposed            # False
same_name(precomposed, decomposed)   # True
```

The fix is to normalize both sides to the same form before comparing. The bug appeared on my Mac, and whether the server would ever have produced it depends on how each tool along the way wrote the names, which I had no way to check. Normalizing costs nothing on either machine, so the question never needed an answer.

### Every question is a round trip

The first version of the scan walked the whole tree and asked the file system, for every entry, whether it was a file before looking at its extension. On a local disk each of those questions is cheap. On a network share each one travels over the network, and the tree held about 140,000 files, of which about 6,600 were layouts. Filtering on the extension while the walk listed each folder, with no per-file question at all, left only the layouts for the tool to look at. The same round of fixes raised the limit on how long a run may last from five minutes to thirty. Both changes came from runs on their share.

### A folder you cannot read looks empty

Some folders could not be read by the accounts that ran the tool. That was their configuration, and it was fixed on their side. What carries over to any similar tool is how Python behaves in the meantime: its directory walks do not raise an error for a folder they cannot open. They skip it.

The scan wrapped its walk in a `try`/`except` for permission errors, but that handler could never fire for an unreadable folder: `Path.rglob` swallows the error and moves on. A folder the tool could not read looked exactly like a folder with no layouts in it, and a report whose layouts lived there came back with fewer candidates or none. A later version of the tool fixed that. `os.walk` is one way to do it: it takes an `onerror` callback that receives each error with the path that caused it, which is enough to list every unreadable folder next to the results:

```python
import os

def scan(root):
    layouts, errors = [], []
    for folder, _subfolders, files in os.walk(root, onerror=errors.append):
        layouts += [os.path.join(folder, name) for name in files
                    if name.lower().endswith((".kml", ".kmz"))]
    return layouts, [error.filename for error in errors]
```

That list turns a silent gap into a question for whoever manages the share.

### The machine itself

The rest came from Windows, most of it found on a call with someone else at the keyboard:

- **Running from the share.** With the tool and its environment in a folder on the network share, numpy failed to import its compiled libraries before anything else ran. The tool has to live on a local disk; the data can stay on the share.
- **The console's code page.** Under cp1252, the emoji status markers the tool printed raised encoding errors, and so did reading a subprocess's output without an explicit encoding. The fix was to state UTF-8 wherever text crossed a boundary.
- **The wrong Python.** The interface launched the matcher as a subprocess called `python`, and on Windows that name can resolve to some other interpreter on the PATH. `sys.executable` names the interpreter that is actually running.
- **Environments don't travel.** A virtual environment created on one machine fails on another, in this case with `%1 is not a valid Win32 application`. It has to be created on each machine.

None of these is exotic, and none could have appeared on a copy running on a Mac. The README's troubleshooting notes are what is left of those calls.

---

## A Tool for People Who Don't Run Scripts

The people who would use the tool were the ones who would otherwise have done the matching by hand, and none of them were developers. A script driven by command-line arguments would have meant a call every time someone needed to run it, so I built it as a small web application with Streamlit, served on the user's own machine: choose the CSV of reports and the root folder, set the filters, run, read the results, and export them as CSV, Excel, or a ZIP with the best layout for each report in its own folder. Filters for exact revision matches only, for the newest revisions of each project, and for excluding whole projects or top-level folders let a reviewer narrow the table before checking it.

Getting it running had to take a double-click as well. The launcher is a batch file that starts PowerShell with the execution policy bypassed for that one process, installs uv into the user's profile if it is missing, creates the environment with a pinned Python version, installs four dependencies and starts the app on a local address. Nothing in that chain needs an administrator, and nobody has to have Python installed beforehand.

---

## Final Thoughts

The tool went into use. On their server, roughly two thirds of the reports came out matched correctly, in a job that had been planned as entirely manual, and the rest was left for the manual review the whole job would otherwise have needed. On the copy, nearly every report had found at least one candidate layout. The distance between those two figures is the honest measure of a matching tool: coverage counts candidates, and only the people who know the projects can say which candidates are right.

Two things from this project apply to any job where the data cannot travel. The first is to ask for the shape of the data at full breadth before asking for its content at any depth. A sample of complete files answers questions about content. For a problem that lives in names, the questions are about variety, and only a copy of every name can answer them.

The second is that a copy brings the names and leaves the environment behind: the operating system, the network, the permissions, the interpreter on the PATH. Those problems only show up on the client's machines, so the people who will run the tool belong on a call early, and the tool should say what it could not read instead of quietly returning less.

---

**Thanks for reading. If you found this useful, feel free to share it with anyone building a tool for data they are not allowed to see.**
