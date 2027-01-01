---
name: yay-security
description: Find and fix security holes in a web app you own or work on, covering sign-in, permissions, unsafe input, secrets, uploads and packages, based on the OWASP Top 10. Use when someone asks for a security check, adds login, payments, uploads or an API, handles personal data, or asks whether something is safe.
---

# Yay Security

Think about what a stranger could do with every address, field and file in the app. Then close it on the server.

## 1. Draw the map

List these before you look at single lines:

- **Doors:** pages, API routes, server actions, webhooks, uploads, scheduled jobs.
- **Valuables:** accounts, personal data, money, secrets.
- **Who may do what:** a visitor, a signed-in person, the owner of a thing, an admin.

Start where a door leads straight to something valuable.

## 2. Check, worst first

**Permissions**
- Every door checks on the server who is asking, and whether **this thing** is theirs. Change the id in the address in your head: do you get someone else's invoice?
- Hiding a button is not a check. Neither is a check in middleware alone.
- Fields such as `role`, `price` and `userId` are never taken from the request.

**Input**
- SQL with parameters, never glued together from text. The same goes for shell commands and file paths.
- Text from people is shown as text. Look for `dangerouslySetInnerHTML`, `innerHTML`, and links that could start with `javascript:`. If HTML is needed, clean it with a maintained library.
- If the server opens an address someone typed, allow only the hosts you know. Block internal ones.
- Sending people on after sign-in: only to your own pages.
- Uploads: limit the size, check the real type, make up the file name yourself, and keep them off your main domain if you can.

**Sign-in**
- Use the library or service the project has. Don't invent your own.
- Passwords are hashed with Argon2id, scrypt or bcrypt. Session cookies are `HttpOnly`, `Secure` and `SameSite`.
- Limit attempts for sign-in, codes and password resets. Give the same answer whether the account exists or not.
- Reset links work once and run out soon. A new password ends the other sessions.
- Cookies and changes together need protection against requests from other sites.

**Secrets**
- None in the code, the git history, the logs or the browser bundle. Anything that starts with `NEXT_PUBLIC_` or `VITE_` is public.
- Found one? Don't repeat its value. Say where it is, and that it has to be **replaced** at the provider. Deleting the line isn't enough.

**The rest**
- Webhooks: check the signature on the raw body, and handle the same event only once.
- Errors shown to people say nothing about the inside. Logs hold no passwords, tokens or card numbers.
- Packages: run the audit command, and look at what is really used. Check the name before you add a new one.
- Headers: HTTPS only, a content security policy, and no open CORS together with cookies.

## 3. Prove it, safely

Follow the input from the door to the place where it does harm. Look for a check on the way. Show the problem with a small test on your own computer and with made-up data. Never try it on a live site, on other people's data or on a system you have no permission for.

## 4. Report and fix

Worst first. For each: who can do what, where, how sure you are, and the fix.

> **Anyone signed in can read every invoice** (`api/invoices/[id]/route.ts:12`)
> The route looks up the id but never checks the owner.
> Fix: add `ownerId: user.id` to the query, and answer 404 if nothing is found.

Fix the cause once, in a shared place, and add a test that tries the attack. Don't switch a protection off to make something work.

Finish with what you checked and what you didn't. Never say that an app "is secure". For payments, health data or anything large, suggest a check by a specialist.
