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

OverTheWire’s Bandit starts with a file called `readme`. Reading it is as simple as typing `cat readme` and pressing Enter.

In [Level 1 → 2](https://overthewire.org/wargames/bandit/bandit2.html), the goal sounded familiar. I needed to read a file in `bandit1`’s home directory to get the password for `bandit2`. This time, the entire filename was a single dash (`-`).

Try the same approach with `cat -` and you’ll end up in a staring contest with your terminal. You’re waiting for `cat` to print the password. **It’s waiting for you to type something.**

To see why, let’s start with what I found after logging in as `bandit1`.

```console
bandit1@bandit:~$ ls
-
```

## Checking what I could read

The `~` in my prompt confirmed I was in my home directory. I ran `ls -l` to check the file’s size, owner, and permissions.

<img src="/Security-Writeups/nulltrace/bandit-level-1-to-2/listing.png" alt="Terminal showing ls and ls -l. The listing reads -rw-r----- 1 bandit2 bandit1 33 Oct 25 13:37 -" width="697" height="252" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

There are two dashes worth picking out in that last line. The **first** character tells me this is a regular file. The **last** character is its name.

The nine characters after the file type explain why I could read a file owned by the next level’s account. I read them in groups of three.

| Permission | Applies to | Access |
| --- | --- | --- |
| `rw-` | Owner, `bandit2` | Read and write |
| `r--` | Group, `bandit1` | Read only |
| `---` | Everyone else | No access |

My account belonged to the `bandit1` group, so the `r` in the middle set gave me read access. The size column showed 33 bytes. I had a readable file with data in it.

## Why `cat -` waits for input

The [manual for `cat`](https://man7.org/linux/man-pages/man1/cat.1.html) gives a single dash a special meaning. When `cat` receives exactly `-` as a filename argument, it reads from **standard input** (stdin). In an interactive terminal, that usually means whatever you type.

You can see the behavior for yourself. Run `cat -`, type `hello`, and press Enter.

```console
$ cat -
hello
hello
```

The terminal displays the first `hello` as you type. The second comes from `cat` writing the line back to the screen. Press **Ctrl+D** on an empty line to end the input and return to the prompt.

This also explains why the command gives no error. From its point of view, everything is working. It’s waiting for the next line.

## The command I used

I added two characters in front of the filename.

```bash
cat ./-
```

It printed the password for `bandit2`. I’ve left the password out so you can solve the level yourself.

<img src="/Security-Writeups/nulltrace/bandit-level-1-to-2/solution.png" alt="Terminal showing cat ./- with the password redacted." width="540" height="109" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

The dot (`.`) means the current directory. The slash (`/`) separates that directory from the filename. Together, `./-` tells `cat` to open the file named `-` in my current directory.

**The filename stayed the same. What changed was the argument I passed to `cat`.** The string `./-` is a path, so it falls outside the special case for a lone dash.

## Why quotes and `--` don’t solve this one

Two common ways of handling unusual filenames look promising here.

- **`cat "-"`** — The shell removes the quotes before running the command. What reaches `cat` is still a single dash.
- **`cat -- -`** — The double dash ends option processing. The final dash still means standard input to `cat`, even after option processing has ended.

That second distinction is easier to see with a different filename. If I had a file named `-n`, then `cat -n` would turn on line numbering. In that case, `cat -- -n` would open the file. A lone `-` is different because it has a special meaning even in the position where a filename belongs.

## Another way to read the same file

There’s a second solution that uses the very behavior that made `cat -` confusing.

```bash
cat < -
```

Here, the shell opens the file named `-` and connects it to standard input. Then it runs `cat` without a filename. This time, reading standard input is exactly what we want.

The difference comes down to **who opens the file**. With `cat ./-`, `cat` opens it. With `cat < -`, the shell does.

That’s the part of this level I’ll remember. When a command sits quietly at a blank line, I’ll check where it’s getting its input before assuming it’s stuck.
