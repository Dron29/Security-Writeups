---
title: About Dron Patel
description: "I’m Dron Patel. On NullTrace I share how I work through security labs, from the first clue to the reason I chose my next step."
layout: about
---

<div class="wrap profile">
  <section class="about-intro">
    <div>
      <div class="eyebrow"><span aria-hidden="true">~/</span> Behind NullTrace</div>
      <h1>Hi, I’m <em>Dron Patel.</em></h1>
      <p>When a security walkthrough says “just check the file permissions,” I want to ask the person who wrote it, <strong>“What made you look there?”</strong></p>
      <p>I can look up a command in seconds. Figuring out which detail matters when I’m staring at a screen full of output takes me a lot longer.</p>
      <p>That’s the part of penetration testing I’m working on. I started NullTrace so I could come back to a problem months later and still understand why I took the next step.</p>
      <div class="actions">
        <a class="btn primary" href="{{< relref "/posts" >}}">Browse writeups <span aria-hidden="true">→</span></a>
        <a class="btn" href="https://github.com/Dron29">GitHub <span aria-hidden="true">↗</span></a>
      </div>
    </div>
    <figure class="terminal">
      <div class="tbar"><div class="dots" aria-hidden="true"><b></b><b></b><b></b></div><span>bandit-00.md</span><span class="prompt" aria-hidden="true">&gt;_</span></div>
      <figcaption>
        <h2>Why did I start with <code>pwd</code>?</h2>
        <p>The first Bandit level said the file was in my home directory. Before looking for it, I wanted to know if I was already there.</p>
        <pre><code><em>$</em> pwd
/home/bandit0</code></pre>
        <p>I was. Two words in the brief, “home directory,” had told me where to start.</p>
        <a href="{{< relref "/posts/bandit-level-0-to-1" >}}">Read the first Bandit writeup <span aria-hidden="true">→</span></a>
      </figcaption>
    </figure>
  </section>
  <section class="about-notes">
    <div>
      <h2>What draws me to security</h2>
      <p>Take a shared document. Yesterday you could open it. Today you’ve changed teams. The link is still in your inbox. Should it still work?</p>
      <p>That’s what interests me about web apps and APIs. I want to understand where the system makes that decision and how it knows when your access should end.</p>
    </div>
    <div>
      <h2>If you’re learning alongside me</h2>
      <p>Try the level before you open my writeup. If you get stuck, read until you spot one thing you hadn’t considered. Then close the tab and give it another go.</p>
      <p>I leave the passwords out on purpose. Finding the answer yourself is the fun part.</p>
      <a href="{{< relref "/roadmap" >}}">Follow the Bandit series <span aria-hidden="true">→</span></a>
    </div>
  </section>
</div>
