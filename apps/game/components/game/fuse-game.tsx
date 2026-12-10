"use client";
// Short Fuse in the room: the bomb in the middle of the table showing the letters to use, hearts for
// lives under each player, and the box where the holder types a word.
import { useEffect, useRef, useState } from "react";
import type { FuseView } from "@/game/party-meta";
import type { RoomView } from "@/game/protocol";
import { explode } from "./blast";
import { Panel, RoundEnd, TextMove, act, nameOf } from "./party";
import { PartyStage } from "./party-stage";
import { boomSound } from "./sound";

const STEPS = ["Pass the bomb", "Result"];
const hearts = (p: FuseView, id: string) => "♥".repeat(Math.max(0, p.lives[id] ?? 0)) + "♡".repeat(Math.max(0, p.maxLives - (p.lives[id] ?? 0)));

export function FuseGame({ room }: { room: RoomView }) {
  const p = room.party?.kind === "fuse" ? room.party : null;
  if (!p) return <PartyStage room={room} center={<Bomb letters="?" booms={0} lit={false} hit={null} />} ring={{}} />;

  const over = p.phase !== "play";
  const mine = p.turn === room.you;
  const out = (p.lives[room.you] ?? 0) === 0;
  return (
    <>
      <PartyStage
        room={room}
        tense={!over}
        center={<Bomb letters={over ? "" : p.prompt} booms={p.booms} lit={!over} hit={p.hit} />}
        ring={{
          // No banner: it would sit on top of the bomb and hide the letters.
          notes: (id) => (p.last?.id === id ? [p.last.word] : []),
          tone: (id) => (over && p.winners.includes(id) ? "good" : !over && p.hit === id && p.turn !== id ? "bad" : null),
          status: (id) => (over ? null : (p.lives[id] ?? 0) > 0 ? hearts(p, id) : "out"),
        }}
      />
      <Panel room={room} steps={STEPS} at={over ? 1 : 0} timer={null} hot={mine} title={title(room, p)}>
        {!over && (mine ? (
          <TextMove key={p.words} placeholder={`A word with ${p.prompt}`} label="Pass it on" hint="Any real word of 3 letters or more that hasn't been played. Be quick: nobody can see the fuse." onSend={(text) => act({ type: "guess", text })} />
        ) : (
          <p className="text-sm text-white/70">
            {out ? "You're out for this round. " : "Get a word ready: the letters change every turn. "}
            {p.last ? <>Last word: <b className="text-white">{p.last.word}</b> from {nameOf(room, p.last.id)}. </> : null}
            {p.words} played so far.
          </p>
        ))}
        {over && <RoundEnd room={room} headline={p.winners.includes(room.you) ? "Last one standing!" : `${nameOf(room, p.winners[0])} outlasted everyone`} />}
      </Panel>
    </>
  );
}

/**
 * The bomb on the table, with the letters to use written on it. When one goes off: the canvas blast,
 * the boom, a shake of the whole stage, a jolt for the player it went off on, and a new bomb dropping in.
 */
function Bomb({ letters, booms, lit, hit }: { letters: string; booms: number; lit: boolean; hit: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Only a bomb that goes off while you are watching blows up, not the ones before you joined.
  const seen = useRef(booms);
  const [blast, setBlast] = useState(0);
  useEffect(() => {
    if (booms <= seen.current) return void (seen.current = booms);
    seen.current = booms;
    setBlast(booms);
    boomSound();
    const stage = box.current?.closest<HTMLElement>(".party-stage");
    const c = canvas.current;
    if (!stage || !c || !box.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = box.current.getBoundingClientRect();
    const from = stage.getBoundingClientRect();
    // A shake that dies away, and the player who held it is thrown back for a moment.
    const shake = Array.from({ length: 12 }, (_, i) => ({ translate: `${(Math.random() - 0.5) * 34 * (1 - i / 12)}px ${(Math.random() - 0.5) * 34 * (1 - i / 12)}px` }));
    stage.animate([...shake, { translate: "0 0" }], { duration: 650, easing: "ease-out" });
    const seat = hit ? stage.querySelector(`[data-player="${CSS.escape(hit)}"]`) : null;
    seat?.animate([{ scale: 1, rotate: "0deg", filter: "brightness(3) saturate(0)" }, { scale: 1.35, rotate: "-9deg", filter: "brightness(1.6) sepia(1) hue-rotate(-40deg) saturate(5)" }, { scale: 0.92, rotate: "6deg" }, { scale: 1, rotate: "0deg", filter: "none" }], { duration: 900, easing: "ease-out" });
    return explode(c, at.left + at.width / 2 - from.left, at.top + at.height / 2 - from.top, at.width);
  }, [booms, hit]);
  return (
    <>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-[5] size-full" />
      {/* Above the canvas: the new bomb drops in front of the smoke, so the next letters are never hidden. */}
      <div ref={box} className="absolute left-1/2 top-[27%] z-[6] -translate-x-1/2 -translate-y-1/2">
        {/* Keyed on the blast, so each new bomb drops in after the last one has gone off. */}
        <div key={blast} className={`bomb relative grid size-[15vmin] place-items-center rounded-full ${lit ? "is-lit" : ""} ${blast ? "bomb-in" : ""}`}>
          <span aria-hidden className="bomb-cap absolute -top-[9%] left-1/2 h-[14%] w-[26%] -translate-x-1/2 rounded-md" />
          {lit && <span aria-hidden className="spark absolute -top-[22%] left-[58%] size-[14%] rounded-full" />}
          <span className="text-[5.5vmin] font-black tracking-widest text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.8)]">{letters}</span>
        </div>
      </div>
    </>
  );
}

function title(room: RoomView, p: FuseView) {
  if (p.phase === "over") return "Bomb squad dismissed";
  if (p.phase === "reveal") return `Round ${p.round} result`;
  return p.turn === room.you ? `You have the bomb! A word with ${p.prompt}` : `${nameOf(room, p.turn)} has the bomb: ${p.prompt}`;
}
