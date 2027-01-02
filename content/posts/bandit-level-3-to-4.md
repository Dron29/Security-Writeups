---
title: "Bandit Level 3 → 4 — The Directory That Looked Empty"
linkTitle: "Finding Hidden Files in Linux"
author: Dron
illustration: folder
date: 2027-01-02
draft: false
banditOrder: 4
platform: OverTheWire
difficulty: Beginner
description: "A blank ls result in OverTheWire Bandit Level 3 leads to a lesson in Linux dotfiles, file permissions and what a Bash wildcard can leave behind."
tags: [overthewire, bandit, linux, bash, ctf]
categories: [CTF, OverTheWire]
---

Imagine you’ve just moved a small project into a new folder. The app still runs, the README is there, and the old folder looks empty. You’re about to delete it when you remember one last change you wanted to commit.

You run `git status` in the new folder. Git tells you it can’t find a repository.

The code is right in front of you. Yesterday, you could see every commit you’d made. **Which folder would you check first?**

Keep that question in mind. In OverTheWire’s Bandit Level 3, I had a good reason to take a second look at a directory that appeared empty. The game had just told me there was a password inside.

**What you’ll learn**

- Why `ls` can show nothing in a directory that contains files
- How to tell `.`, `..` and a filename beginning with three dots apart
- When to use `ls -a`, `ls -A` and `ls -la`
- Why a file can be hidden and still be readable

**Short on time?** From `bandit3`’s home directory, run `ls -A inhere` to reveal the name, then `cat inhere/...Hiding-From-You` to read it. All three dots are part of the filename.

## Before you start

Log in as `bandit3` with the password from [Level 2 → 3](https://dron29.github.io/Security-Writeups/posts/bandit-level-2-to-3/).

```bash
ssh bandit3@bandit.labs.overthewire.org -p 2220
```

The password prompt stays blank while you type. Press **Enter** when you’re done.

If this is your first time playing, start with [What Is OverTheWire Bandit? A Beginner’s Guide](https://dron29.github.io/Security-Writeups/posts/what-is-overthewire-bandit/).

## The challenge

In the last two levels, `ls` gave me the filename straight away. The tricky part was getting `cat` to read it.

[Level 3 → 4](https://overthewire.org/wargames/bandit/bandit4.html) gives me the directory name, `inhere`, and tells me the password for `bandit4` is in a hidden file. This time, I have to find out what to type after `cat`.

<img src="/Security-Writeups/nulltrace/bandit-level-3-to-4/goal.png" alt="Bandit Level 3 to 4 asks the player to locate a hidden file inside the inhere directory." width="829" height="231" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

## Step 1: Follow the only name on screen

I started in my home directory with `ls`.

<img src="/Security-Writeups/nulltrace/bandit-level-3-to-4/home.png" alt="The command ls in bandit3’s home directory shows one visible entry, inhere." width="481" height="166" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

There was `inhere`, exactly where the level said it would be. I changed into it and ran the same command again.

```bash
cd inhere/
ls
```

<img src="/Security-Writeups/nulltrace/bandit-level-3-to-4/empty.png" alt="The prompt changes to ~/inhere. Running ls returns immediately to the prompt without listing any names." width="495" height="94" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

The most useful detail in that screenshot is easy to miss. Look just before the dollar sign. The prompt changed from `~` to `~/inhere`.

I was in the right place. The command had finished. There was no error. All I had was a fresh prompt where I expected to see a filename.

## What does an empty listing actually tell you?

Suppose a directory contains two files, `notes.txt` and `.notes.txt`, with identical permissions. Run these two commands in that directory and compare the results.

```console
$ ls
notes.txt
$ ls -A
.notes.txt  notes.txt
```

The first character makes the difference. When [`ls` lists a directory](https://man7.org/linux/man-pages/man1/ls.1.html), it normally skips names beginning with a dot. Files named this way are often called **dotfiles**. The same convention applies to directories.

The dot in `notes.txt` separates the name from the extension. Only a dot at the start changes what a normal listing shows.

That left me with a more precise way to describe the result back in `inhere`. **I’d found no visible entries. I hadn’t yet checked for hidden ones.**

## Step 2: Ask for the full listing

I wanted to see the hidden entries and check whether I could read them, so I combined two options.

```bash
ls -la
```

- `-l` asks for the long format, including permissions, owner, group and size.
- `-a` includes names beginning with a dot.

<img src="/Security-Writeups/nulltrace/bandit-level-3-to-4/hidden.png" alt="The long listing shows two directories named . and .. followed by the 33-byte file ...Hiding-From-You, owned by bandit4 and assigned to group bandit3." width="937" height="264" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto;border-radius:8px">

Read the last column from top to bottom. The three names almost look like a pattern.

| Entry | What it means here |
| --- | --- |
| `.` | The current directory, `/home/bandit3/inhere` |
| `..` | Its parent directory, `/home/bandit3` |
| `...Hiding-From-You` | The file containing the next password |

### Does a third dot take you up another directory?

It’s a reasonable guess after seeing `.` and `..` next to each other. Linux gives those two names special meanings when they appear as complete parts of a path. The pattern ends there.

To go up two directories, you’d write `../..`. The slash separates two trips to the parent directory.

In `...Hiding-From-You`, there’s no slash. All three dots belong to one filename. **The first dot is enough to hide it from a normal listing. The other two matter because you have to spell the name correctly.**

For a cleaner view, try an uppercase `A`.

```console
bandit3@bandit:~/inhere$ ls -A
...Hiding-From-You
```

That’s why I like `ls -A` when a directory looks empty. It includes hidden names while leaving out `.` and `..`. Here, it gives me exactly the line I need.

## Step 3: Check the permissions and read the file

There’s a second way to pick out the right entry in the long listing. Look at the first character of each row. The first two begin with `d` for directory. The last begins with `-` for a regular file.

```text
-rw-r----- 1 bandit4 bandit3 33 Oct 25 13:37 ...Hiding-From-You
```

The owner is `bandit4`, but the group is `bandit3`. The `r` in the middle set of permissions gives my group read access. That was enough to open the file.

```console
bandit3@bandit:~/inhere$ cat ...Hiding-From-You
[password redacted]
```

That gave me the password for `bandit4`.

Here’s the part worth pausing over. I could have run that exact `cat` command the moment I entered `inhere`, **before** running `ls -la`. It would have worked just the same.

You can even ask `ls` for the file by name without using `-a`.

```console
bandit3@bandit:~/inhere$ ls ...Hiding-From-You
...Hiding-From-You
```

The default filter applies when `ls` lists a directory. Give it an exact filename and it can show you that entry directly. Nothing about the file or my permissions changed.

## Another way to solve it from the home directory

You can also give both commands a path and stay in `/home/bandit3` the whole time.

```bash
ls -A inhere
cat inhere/...Hiding-From-You
```

Here the slash separates the directory name from the filename. The three dots still belong to the file.

## Quick reference

| Command | What you’ll see inside `inhere` |
| --- | --- |
| `ls` | No names |
| `ls -l` | No file entries, though you may see a `total` line |
| `ls -a` | `.`, `..` and `...Hiding-From-You` |
| `ls -A` | Only `...Hiding-From-You` |
| `ls -la` | All three entries with permissions, ownership and size |
| `ls -lA` | The full details for the one file you’re looking for |

## Why this matters beyond Bandit

There’s a useful connection between this level and [the wildcard example in Level 2](https://dron29.github.io/Security-Writeups/posts/bandit-level-2-to-3/#other-ways-to-solve-it).

There, `./--*` matched a name starting with two dashes. It’s tempting to assume that `*` on its own matches everything in a directory. Under [Bash’s default settings](https://man7.org/linux/man-pages/man1/bash.1.html), it skips names beginning with a dot.

Two different programs are making similar choices here. When you run `ls`, the program decides which names to display. When you type a wildcard, Bash decides which names to pass to the program in the first place.

You can see the difference without moving or changing anything. In a folder containing `notes.txt` and `.notes.txt`, compare these commands.

```console
$ ls -A
.notes.txt  notes.txt
$ printf '%s\n' *
notes.txt
```

The second command prints each name Bash matched. By the time `printf` runs, `.notes.txt` is already missing from the list.

## Key takeaways

- Check for hidden entries before calling a directory empty.
- Use `ls -A` to see the names and `ls -la` when you also want permissions and directory entries.
- A leading dot affects visibility. It doesn’t stop someone with read access from opening the file.
- Before relying on a wildcard, check what Bash will actually include.

## Back to the old project folder

Remember the project that ran perfectly even though Git couldn’t find it? There’s one detail I left out. You selected the files with `old-project/*` in Bash.

Here’s what a look inside both folders reveals.

```console
$ ls old-project
$ ls -A old-project
.git
$ ls -A new-project
README.md  app.py
```

In a [typical Git project](https://git-scm.com/docs/gitrepository-layout), the hidden `.git` directory holds the local repository. Bash included the README and the Python script in the move, so the app still ran. It left `.git` behind.

The new folder has today’s code. **The folder you were about to delete has every commit that got you there.**
