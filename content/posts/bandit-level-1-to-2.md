---
title: "OverTheWire Bandit Level 1 → 2 — How to read a file named ‘-’"
date: 2026-12-29
draft: false
banditOrder: 2
platform: OverTheWire
difficulty: Beginner
description: "Why cat - waits for input, how cat ./- reads a file named with a single dash, and where shell redirection fits into OverTheWire Bandit Level 1."
tags: [overthewire, bandit, linux, bash, ctf]
categories: [CTF, OverTheWire]
---

The password for the next level is sitting in a file you have permission to read. The only problem is its name: a single dash. Type the obvious command and your terminal appears to freeze.

This walkthrough shows how to read the file and, more usefully, why the obvious command fails.

**What you’ll learn**

- Why `cat -` waits for you instead of opening the file
- How to read file permissions from `ls -l`
- Why quotes and `--` don’t help here
- Two different ways to solve the level, and how they differ

**Short on time?** Run `cat ./-`. Stay for the explanation, because this behaviour shows up in many tools besides `cat`.

## Before you start

Log in as `bandit1`, using the password you found in [Level 0 → 1](https://dron29.github.io/Security-Writeups/posts/bandit-level-0-to-1/):
```bash
ssh bandit1@bandit.labs.overthewire.org -p 2220
```

Nothing appears on screen while you type the password. That’s normal.

New to the wargame? Start with [What Is OverTheWire Bandit? A Beginner’s Guide](https://dron29.github.io/Security-Writeups/posts/what-is-overthewire-bandit/).

## The challenge

Bandit starts you off gently with a file called `readme`. You type `cat readme`, press Enter, and you’re done.

[Level 1 → 2](https://overthewire.org/wargames/bandit/bandit2.html) sounds just as familiar: read a file in `bandit1`’s home directory to get the password for `bandit2`. This time, though, the entire filename is `-`.

Try the same approach with `cat -` and you’ll end up in a staring contest with your terminal. You’re waiting for `cat` to print the password. **It’s waiting for you to type something.**

If you’re stuck there right now, press **Ctrl+C** to get your prompt back.

## Step 1: Look around

Here’s what I found after logging in:
```console
bandit1@bandit:~$ ls
-
```

The `~` in the prompt confirms I’m in my home directory. There’s one file, and its name is the dash.

## Step 2: Check what you can read

Next, I ran `ls -l` to see the file’s permissions, owner and size.

<img src="/Security-Writeups/nulltrace/bandit-level-1-to-2/listing.png" alt="Terminal showing ls and ls -l. The listing reads -rw-r----- 1 bandit2 bandit1 33 Oct 25 13:37 -" width="697" height="252" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

*[Screenshot: listing.png. Terminal showing `ls` and `ls -l`, with the line `-rw-r----- 1 bandit2 bandit1 33 Oct 25 13:37 -`]*

That line has two dashes worth telling apart. The **first** character says this is a regular file. The **last** character is the file’s name.

The nine characters after the file type explain why I can read a file owned by the next level’s account. Read them in groups of three:

| Permission | Applies to        | Access         |
| ---------- | ----------------- | -------------- |
| `rw-`      | Owner (`bandit2`) | Read and write |
| `r--`      | Group (`bandit1`) | Read only      |
| `---`      | Everyone else     | No access      |

My account belongs to the `bandit1` group, so the `r` in the middle set gives me read access. The size column shows 33 bytes. So the file is readable and it has data in it. Permissions aren’t the obstacle. The name is.

## Why `cat -` waits for input

The [manual for `cat`](https://man7.org/linux/man-pages/man1/cat.1.html) gives a lone dash a special meaning. When `cat` receives exactly `-` as a filename, it reads from **standard input** (stdin) instead of opening a file. In an interactive terminal, standard input is your keyboard.

You can watch it happen. Run `cat -`, type `hello` and press Enter:
```console
$ cat -
hello
hello
```

The first `hello` is your typing. The second is `cat` writing the line back to the screen. Press **Ctrl+D** on an empty line to end the input and return to the prompt.

That’s also why there’s no error message. From `cat`’s point of view, everything is working. It’s waiting for the next line.

## Step 3: Read the file

The fix is two extra characters:
```bash
cat ./-
```

This prints the password for `bandit2`. I’ve left it out so you can solve the level yourself.

<img src="/Security-Writeups/nulltrace/bandit-level-1-to-2/solution.png" alt="Terminal showing cat ./- with the password redacted." width="540" height="109" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

*[Screenshot: solution.png. Terminal showing `cat ./-` with the password redacted]*

Here’s what each part means:

- `.` is the current directory.
- `/` separates the directory from the filename.
- `-` is the file.

**The filename stayed the same. What changed is the argument passed to `cat`.** The string `./-` is not a lone dash, so the special rule doesn’t apply and `cat` treats it as an ordinary path.

A full path works for the same reason:
```bash
cat /home/bandit1/-
```

## Why quotes and `--` don’t work

Two common tricks for awkward filenames look promising. Neither helps.

**`cat "-"`** fails because the shell removes the quotes before running the command. `cat` still receives a single dash.

**`cat -- -`** fails because `--` only means “stop looking for options”. A lone `-` isn’t an option here. It’s `cat`’s name for standard input, and it keeps that meaning after `--`.

The difference is easier to see with another filename. For a file named `-n`:

- `cat -n` treats `-n` as an option and turns on line numbering.
- `cat -- -n` opens the file.

So `--` rescues filenames that look like options. It can’t rescue a lone dash.

## Another solution: let the shell open the file

The behaviour that made `cat -` confusing can also work in your favour:
```bash
cat < -
```

The `<` tells the shell to open the file named `-` and connect it to standard input. Then the shell runs `cat` with no filename, so `cat` reads standard input. This time, that’s exactly what you want.

The difference is **who opens the file**. With `cat ./-`, `cat` opens it. With `cat < -`, the shell does.

## Quick reference

| Command               | Reads the file? | Why                                         |
| --------------------- | --------------- | ------------------------------------------- |
| `cat -`               | No              | A lone dash means standard input            |
| `cat "-"`             | No              | The shell strips the quotes                 |
| `cat -- -`            | No              | `--` doesn’t change what `-` means to `cat` |
| `cat ./-`             | **Yes**         | It’s a path, not a lone dash                |
| `cat /home/bandit1/-` | **Yes**         | Full path, same reason                      |
| `cat < -`             | **Yes**         | The shell opens the file                    |

## Why this matters beyond Bandit

Many command-line tools also accept `-` to mean standard input (or standard output). And any filename that *starts* with a dash can be mistaken for an option.

That second point has a security side. If a script runs a command on `*` in a folder where someone else can create files, a filename such as `-n` can be read as an instruction instead of data. This is a form of **argument injection**. Writing `./*` or putting `--` before the filenames prevents filenames from being read as options.

## Key takeaways

- Prefix an awkward filename with `./` to make it clearly a path.
- `--` ends option processing, but it doesn’t change the meaning of a lone `-`.
- **Ctrl+D** ends input. **Ctrl+C** cancels the command.
- When a command sits quietly at a blank line, check where it’s getting its input before assuming it’s stuck.

That last one is the part of this level I’ll remember.
