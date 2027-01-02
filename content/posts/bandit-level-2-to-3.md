---
title: "Bandit Level 2 → 3: Spaces and Leading Dashes in Linux Filenames"
author: Dron
linkTitle: "Spaces and Leading Dashes in Linux Filenames"
illustration: folder
date: 2027-01-01
draft: false
banditOrder: 3
platform: OverTheWire
difficulty: Beginner
description: "Read a file with spaces and leading dashes in OverTheWire Bandit Level 2. See what Bash passes to cat and why quoting the filename only solves half the problem."
tags: [overthewire, bandit, linux, bash, ctf]
categories: [CTF, OverTheWire]
---

You can run `cat meeting notes.txt`, get a screenful of text, and never open the file called `meeting notes.txt`.

How many files did `cat` try to open?

**Two.** Bash asked `cat` to read `meeting` first and `notes.txt` second. The space that looked like part of the name told Bash where to split it.

Running `cat "meeting notes.txt"` fixes that. In OverTheWire’s Bandit Level 2, the file is called `--spaces in this filename--`. **Why does the same trick fail here?**

**What you’ll learn**

- How Bash turns one line of text into separate arguments
- When to use single quotes, double quotes or backslashes
- Why a filename that starts with dashes needs extra care
- How to see the arguments a command receives and spot the same mistake in a script

**Short on time?** From `bandit2`’s home directory, run `cat "./--spaces in this filename--"`. I used backslashes in my terminal. Both versions pass the same path to `cat`.

## Before you start

Log in as `bandit2` with the password from [Level 1 → 2](https://dron29.github.io/Security-Writeups/posts/bandit-level-1-to-2/).

```bash
ssh bandit2@bandit.labs.overthewire.org -p 2220
```

The password prompt stays blank while you type. Enter the password and press **Enter**.

New to the game? Start with [What Is OverTheWire Bandit? A Beginner’s Guide](https://dron29.github.io/Security-Writeups/posts/what-is-overthewire-bandit/).

## The challenge

In the previous level, I read a file named `-` by typing `cat ./-`. In [Level 2 → 3](https://overthewire.org/wargames/bandit/bandit3.html), the password for `bandit3` is once again in a file in my home directory.

<img src="/Security-Writeups/nulltrace/bandit-level-2-to-3/goal.png" alt="Bandit’s level goal identifies the file --spaces in this filename-- in the home directory." width="1245" height="268" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

The trick from Level 1 still works on the leading dashes. That leaves three spaces to deal with.

## Step 1: Look around

```console
bandit2@bandit:~$ ls
--spaces in this filename--
```

The `~` in my prompt told me I was in my home directory. The output matched the level description. I wanted to confirm where the filename started and ended, so I switched to the long listing.

## Step 2: Check the file and its permissions

I ran `ls -l`.

<img src="/Security-Writeups/nulltrace/bandit-level-2-to-3/listing.png" alt="One file listed by ls -l with permissions -rw-r-----, owner bandit3, group bandit2 and size 33 bytes." width="1054" height="231" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

There’s one entry here. The owner is `bandit3`, the group is `bandit2`, and the file is 33 bytes long. Everything after `13:37` belongs to the name, including the spaces and both pairs of dashes.

The first character in `-rw-r-----` tells me this is a regular file. The next nine characters tell me who can read it.

| Permission | Applies to | Access |
| --- | --- | --- |
| `rw-` | Owner (`bandit3`) | Read and write |
| `r--` | Group (`bandit2`) | Read only |
| `---` | Everyone else | No access |

The `r` in the middle group gave me the read access I needed as `bandit2`.

### My first attempt

I typed the name exactly as it appeared in the listing.

```bash
cat --spaces in this filename--
```

<img src="/Security-Writeups/nulltrace/bandit-level-2-to-3/error.png" alt="cat reports an unexpected argument '--spaces' and suggests using '-- --spaces' to pass it as a value." width="847" height="364" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

The terminal reported `unexpected argument '--spaces' found` and suggested adding a separate `--`. On a system with GNU `cat`, you may see `unrecognized option '--spaces'` instead.

Look at where both messages stop. It’s the first space in the filename.

## Problem 1: Why one filename became four arguments

A space is an ordinary character in a Linux filename. It has a second job on a Bash command line. Unless you quote or escape it, a space separates words.

An **argument** is a value you pass to a command. In the opening example, `cat meeting notes.txt` passes two arguments to `cat`. To pass one filename containing a space, you can use any of these three forms.

```bash
cat 'meeting notes.txt'
cat "meeting notes.txt"
cat meeting\ notes.txt
```

- **Single quotes** keep the text between them literal.
- **Double quotes** keep the space and still let Bash expand variables such as `$HOME`.
- **A backslash** before an unquoted space makes that space part of the current word.

Bash removes the quoting characters before it runs the command. In each case, `cat` receives the same filename, `meeting notes.txt`, with the space intact.

### See the arguments for yourself

You can test this without creating a single file. Bash’s `printf` repeats the format `<%s>\n` for each value that follows it. The angle brackets mark the edges of each argument, and `\n` starts a new line.

Here’s what Bash did with the name in my first attempt.

```console
$ printf '<%s>\n' --spaces in this filename--
<--spaces>
<in>
<this>
<filename-->
```

Now watch what changes when I add quotes.

```console
$ printf '<%s>\n' "--spaces in this filename--"
<--spaces in this filename-->
```

The other three words were there all along. In the first command, Bash passed them separately. The error only mentioned `--spaces` because that was the first argument `cat` rejected.

## Problem 2: Why quoting the filename still fails

The second `printf` example gives us exactly one argument. So why does this command still fail?

```bash
cat "--spaces in this filename--"
```

By the time `cat` sees the argument, the quotes are gone. The first two characters are `--`, just as they are in `--help`. So `cat` tries to interpret the entire filename as a long option.

Now try the terminal’s suggestion on its own.

```bash
cat -- --spaces in this filename--
```

The standalone `--` tells `cat` to stop looking for options. But it comes too late to change how Bash read the line. Now `cat` tries to open four files.

That’s the distinction that made this level click for me. **Bash decides where each argument ends. Then `cat` decides what each argument means.**

## Step 3: Read the file

Here’s the command I used to get the password.

```bash
cat ./--spaces\ in\ this\ filename--
```

<img src="/Security-Writeups/nulltrace/bandit-level-2-to-3/solution.png" alt="The successful cat command uses a relative path and a backslash before each of the three spaces. The password is redacted." width="790" height="187" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

Read it from left to right.

- `./` points to the current directory. The path begins with a dot, so `cat` treats it as a filename.
- Each `\` protects the space immediately after it. All three spaces stay inside the same argument.
- The final `--` is part of the filename. Leave it in place.

That printed the password for `bandit3`. I’ve covered it in the screenshot.

**Save yourself some typing.** Enter `cat ./--sp` and press **Tab**. With filename completion enabled and only one match, Bash can finish the path and escape the spaces for you.

## Other ways to solve it

### Quote the entire path

```bash
cat "./--spaces in this filename--"
```

This is the version I’d type next time. Two quotes are easier to check than three separate backslashes, especially when a filename gets longer.

### Combine the terminal’s hint with quotes

```bash
cat -- "--spaces in this filename--"
```

The first `--` stands alone. It ends option processing. The second pair of dashes belongs to the quoted filename.

If you tried `cat -- -` in Level 1, you might remember that it still waited for input. A lone `-` means standard input to `cat` even after option processing ends. Here, the dashes are just the beginning of a longer name.

### Let the shell open the file

```bash
cat < "--spaces in this filename--"
```

Bash opens the file and connects it to standard input. The quotes keep the filename together. Since `cat` never receives the name, it has no dashes to interpret.

### Use a wildcard when you know what will match

```bash
cat ./--*
```

Bash expands `./--*` into the matching paths. Each match stays together, even if its name contains spaces. That works here because only one file matches.

In a busier directory, I’d check first with `printf '<%s>\n' ./--*`. If three paths match, `cat` will read all three in sequence.

## Quick reference

| Command | Works here? | What happens |
| --- | --- | --- |
| `cat --spaces in this filename--` | No | Bash passes four arguments. The first looks like an option. |
| `cat "--spaces in this filename--"` | No | One argument still looks like an option. |
| `cat ./--spaces in this filename--` | No | The dot handles the dashes. The spaces still separate four paths. |
| `cat -- --spaces in this filename--` | No | Option processing ends, but four names remain. |
| `cat ./--spaces\ in\ this\ filename--` | **Yes** | Each backslash preserves one space in the path. |
| `cat "./--spaces in this filename--"` | **Yes** | One quoted path starting with a dot. |
| `cat -- "--spaces in this filename--"` | **Yes** | One filename after the end of options. |
| `cat < "--spaces in this filename--"` | **Yes** | Bash opens the file for `cat`. |
| `cat ./--*` | **Yes** | Exactly one path matches in this directory. |

## Why this matters beyond Bandit

A script that works with `report.txt` can break the day someone saves a file as `January report.txt`. The surprising part is that you can quote the name correctly when you store it and still pass two arguments when you use it.

```console
$ file="January report.txt"
$ printf '<%s>\n' $file
<January>
<report.txt>
$ printf '<%s>\n' "$file"
<January report.txt>
```

The space is still in the variable. The quotes on the first line only apply to the assignment. When Bash expands `$file` without quotes, it can split the result into several words. That step is called **word splitting**. Using `"$file"` preserves the value as one argument.

For the Bandit file, both lessons fit into two lines.

```bash
file="--spaces in this filename--"
cat -- "$file"
```

The same idea works in a loop. This one reads each visible regular file in the current directory and skips directories.

```bash
for file in ./*; do
  [ -f "$file" ] || continue
  cat -- "$file"
done
```

If someone else chooses the filenames, a name such as `-n` can change how `cat` behaves. It turns on line numbering when interpreted as an option. Using paths that start with `./` avoids that ambiguity, and quoting `"$file"` keeps each path together. [ShellCheck](https://www.shellcheck.net/wiki/SC2086) can flag unquoted variables while you’re reviewing a script.

## Key takeaways

- Quote a path or escape each space to keep a filename together.
- For names starting with a dash, use `./` or, if the command supports it, a standalone `--`.
- Quote a filename variable each time you use it as an argument.
- When an error mentions only part of a filename, try `printf '<%s>\n'` to see what the shell passed along.

Back to those meeting notes. Suppose the folder contains all three files, each with a different line of text. Here’s how easy it is to get a convincing answer from the wrong files.

```console
$ cat meeting notes.txt
Friday at 10
Room 204
$ cat "meeting notes.txt"
Cancelled. We’ll reschedule next week.
```

Both commands succeeded. Only the second one would have saved me a trip to Room 204.
