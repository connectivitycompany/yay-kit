"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, AvatarFallback, LinkBox, LinkOverlay, Tag, ToggleGroup, ToggleGroupItem } from "@yaykit/ui";
import { BASE, dateFmt } from "./config";
import { allTags, posts } from "./posts";

export const PostList = () => {
  const [tag, setTag] = useState("");
  const shown = tag ? posts.filter((p) => p.tags.includes(tag)) : posts;
  return (
    <div className="flex flex-col gap-8">
      <ToggleGroup type="single" value={tag} onValueChange={setTag} aria-label="Filter by topic" size="sm" className="flex-wrap">
        {allTags.map((t) => (
          <ToggleGroupItem key={t} value={t}>{t}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="sr-only" aria-live="polite">{shown.length} posts</p>
      <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
        {shown.map((p, i) => (
          <li key={p.slug}>
            <LinkBox className="group flex h-full flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker transition-[translate,box-shadow] duration-(--yay-duration-base) ease-pop hover:-translate-y-1 hover:shadow-sticker-lift motion-reduce:hover:translate-y-0">
              <div className={`grid h-32 place-items-center ${p.cover}`}>
                <span aria-hidden="true" className={`font-display text-5xl font-extrabold opacity-90 ${i % 2 ? "rotate-3" : "-rotate-3"}`}>{p.tags[0]}</span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex flex-wrap gap-1.5">
                  {p.tags.map((t) => <Tag key={t} size="sm">{t}</Tag>)}
                </div>
                <LinkOverlay asChild>
                  <Link href={`${BASE}/${p.slug}`} className="font-display text-xl font-extrabold leading-tight tracking-[-0.02em]">{p.title}</Link>
                </LinkOverlay>
                <p className="m-0 flex-1 text-fg-muted">{p.excerpt}</p>
                <div className="flex items-center gap-2 text-sm text-fg-muted">
                  <Avatar size="sm"><AvatarFallback tone={p.author.tone}>{p.author.initials}</AvatarFallback></Avatar>
                  <span className="font-semibold text-fg">{p.author.name}</span> · <time dateTime={p.date}>{dateFmt.format(new Date(p.date))}</time> · {p.minutes} min
                </div>
              </div>
            </LinkBox>
          </li>
        ))}
      </ul>
    </div>
  );
};
