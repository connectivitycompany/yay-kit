import type { ReactNode } from "react";
/*
 * Your documentation, as data. Each page has a slug, a section for the sidebar,
 * and a body made of sections (each becomes a heading + an "On this page" link).
 * Swap this for MDX or a CMS when you outgrow it.
 */
import { Alert, AlertDescription, AlertTitle, CodeBlock, Kbd } from "@yaykit/ui";

export interface DocSection {
  id: string;
  title: string;
  body: ReactNode;
}
export interface DocPage {
  slug: string;
  section: string;
  title: string;
  description: string;
  sections: DocSection[];
}

export const pages: DocPage[] = [
  {
    slug: "",
    section: "Getting started",
    title: "Introduction",
    description: "Holo API prints and ships stickers from your own app — one request per order.",
    sections: [
      {
        id: "what",
        title: "What you can build",
        body: (
          <>
            <p>Holo API turns a picture into a real, die-cut sticker at someone&apos;s door. Shops use it to sell custom packs; apps use it to send stickers as rewards.</p>
            <ul>
              <li>Upload artwork and get a print-ready proof back.</li>
              <li>Place orders in any of three finishes.</li>
              <li>Track every order with webhooks.</li>
            </ul>
          </>
        ),
      },
      {
        id: "how",
        title: "How it works",
        body: (
          <>
            <p>Every order goes through four states: <code>proofing</code>, <code>printing</code>, <code>shipped</code> and <code>delivered</code>. You get a webhook at each step.</p>
            <Alert tone="info">
              <AlertTitle>Test mode is free</AlertTitle>
              <AlertDescription>Use a key starting with <code>test_</code> and nothing gets printed or charged.</AlertDescription>
            </Alert>
          </>
        ),
      },
    ],
  },
  {
    slug: "installation",
    section: "Getting started",
    title: "Installation",
    description: "Add the SDK and make your first request in two minutes.",
    sections: [
      {
        id: "install",
        title: "Install the SDK",
        body: (
          <>
            <p>The SDK works in Node 20+ and every modern runtime.</p>
            <CodeBlock code="npm install @holo/sdk" language="bash" />
          </>
        ),
      },
      {
        id: "first-request",
        title: "Your first request",
        body: (
          <>
            <p>Create a client with your key and print a test sticker:</p>
            <CodeBlock
              filename="print.ts"
              language="ts"
              code={`import { Holo } from "@holo/sdk";

const holo = new Holo(process.env.HOLO_KEY);

const order = await holo.orders.create({
  artwork: "https://example.com/cat.png",
  finish: "holo",
  quantity: 10,
});

console.log(order.status); // "proofing"`}
            />
          </>
        ),
      },
    ],
  },
  {
    slug: "orders",
    section: "Guides",
    title: "Orders",
    description: "Create, update and cancel sticker orders.",
    sections: [
      {
        id: "create",
        title: "Create an order",
        body: (
          <>
            <p>An order needs artwork, a finish and a quantity. Sizes default to 3 × 3 inches.</p>
            <table>
              <thead>
                <tr><th>Field</th><th>Type</th><th>Notes</th></tr>
              </thead>
              <tbody>
                <tr><td><code>artwork</code></td><td>URL</td><td>PNG, SVG or PDF</td></tr>
                <tr><td><code>finish</code></td><td>string</td><td><code>holo</code>, <code>matte</code> or <code>vinyl</code></td></tr>
                <tr><td><code>quantity</code></td><td>number</td><td>1 to 10,000</td></tr>
              </tbody>
            </table>
          </>
        ),
      },
      {
        id: "cancel",
        title: "Cancel an order",
        body: (
          <>
            <p>Orders can be cancelled until they reach <code>printing</code>.</p>
            <CodeBlock language="ts" code={`await holo.orders.cancel("ord_123");`} />
          </>
        ),
      },
    ],
  },
  {
    slug: "webhooks",
    section: "Guides",
    title: "Webhooks",
    description: "Hear about every step of an order as it happens.",
    sections: [
      {
        id: "setup",
        title: "Set up an endpoint",
        body: <p>Add an HTTPS endpoint in your dashboard. We send a <code>POST</code> with a JSON body and a signature header for every event.</p>,
      },
      {
        id: "verify",
        title: "Verify the signature",
        body: (
          <>
            <p>Always check the signature before trusting the body:</p>
            <CodeBlock language="ts" code={`const event = holo.webhooks.verify(body, req.headers["holo-signature"]);`} />
            <Alert tone="warning">
              <AlertTitle>Respond fast</AlertTitle>
              <AlertDescription>Reply with a 2xx within 5 seconds, then do slow work in the background.</AlertDescription>
            </Alert>
          </>
        ),
      },
    ],
  },
  {
    slug: "shortcuts",
    section: "Reference",
    title: "Keyboard shortcuts",
    description: "Move around these docs without a mouse.",
    sections: [
      {
        id: "search",
        title: "Search",
        body: <p>Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> (or <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>) anywhere to search every page and heading.</p>,
      },
    ],
  },
];

export const sectionsInOrder = [...new Set(pages.map((p) => p.section))];
export const findPage = (slug: string) => pages.find((p) => p.slug === slug);
