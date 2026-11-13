---
name: prototype-workbench
description: "Build a design sandbox for exploring components and seeing them in a real page. Use when the user wants a component playground, a prototype workbench, or to try a UI idea without changing their application."
license: MIT
compatibility: ">=node-22.12"
allowed-tools: "Bash Read Write Edit Glob Grep"
---

# Prototype Workbench

A design sandbox makes an idea visible so the human can react to it. Build the smallest useful version, then iterate from feedback.

## 1. Understand the idea

Read the request and inspect the project's structure, components, styling, and preview commands. Open any supplied visual reference before building. Reuse the project's conventions; ask only about decisions the files cannot answer.

State the idea being explored, what you will reuse, and where the sandbox will live. A review-only request ends with findings, not a new workbench.

## 2. Build one working slice

Use an existing suitable workbench when available. Otherwise create a consumer-owned sandbox in a location consistent with the project; for a new vanilla workspace, use prototype-workbench/. Keep existing work and application source intact.

Give it a project/actions header, component navigation, and a readable preview. Start with one useful component or composition and an applied page using that same implementation. Grow from small components into compositions only as the idea needs them; atomic design is a way to think, not a folder mandate.

Reuse available tokens and the existing toolchain. An independent sandbox does not require the application's token pipeline. Keep sandbox styling separate from developer chrome and application styling; route requested token generation to design-tokens or the existing token owner.

## 3. Show it working

Open the sandbox and applied page in a browser. Check the requested interaction and desktop/mobile readability. Fix what you observe; name anything you could not verify.

Share the entry paths, a working launch command or URL, and the files to edit. Distinguish a running preview from a stopped one.

## 4. Iterate with the human

Summarize what the working slice demonstrates and invite feedback. Add variants or broader coverage only when they answer the next question. Keep comparison, experiment records, and production integration optional—never prerequisites for a useful sandbox.

Changing application source, accepting a design, or using Git requires the user's instruction; a preview is not approval.
