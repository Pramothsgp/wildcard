"use client";
// Short Fuse in the room: the bomb in the middle of the table showing the letters to use, hearts for
// lives under each player, and the box where the holder types a word.
import { useEffect, useState } from "react";
import type { FuseView } from "@/game/party-meta";
import type { RoomView } from "@/game/protocol";
import { Panel, RoundEnd, TextMove, act, nameOf } from "./party";
import { PartyStage } from "./party-stage";

const STEPS = ["Pass the bomb", "Result"];
const hearts = (p: FuseView, id: string) => "♥".repeat(Math.max(0, p.lives[id] ?? 0)) + "♡".repeat(Math.max(0, p.maxLives - (p.lives[id] ?? 0)));

export function FuseGame({ room }: { room: RoomView }) {
  const p = room.party?.kind === "fuse" ? room.party : null;
  if (!p) return <PartyStage room={room} center={<Bomb letters="?" booms={0} lit={false} />} ring={{}} />;

  const over = p.phase !== "play";
  const mine = p.turn === room.you;
  const out = (p.lives[room.you] ?? 0) === 0;
  return (
    <>
      <PartyStage
        room={room}
        tense={!over}
        center={<Bomb letters={over ? "" : p.prompt} booms={p.booms} lit={!over} />}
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

/** The bomb on the table, with the letters to use written on it. It flashes when one goes off. */
function Bomb({ letters, booms, lit }: { letters: string; booms: number; lit: boolean }) {
  const [flash, setFlash] = useState(0);
  // Only a bomb that goes off while you are watching flashes, not the ones before you joined.
  useEffect(() => {
    if (booms) setFlash(booms);
  }, [booms]);
  return (
    <div aria-live="assertive" className="absolute left-1/2 top-[27%] -translate-x-1/2 -translate-y-1/2">
      {flash > 0 && <span key={flash} aria-hidden className="boom absolute left-1/2 top-1/2 size-[55vmin] rounded-full" />}
      <div className={`bomb relative grid size-[15vmin] place-items-center rounded-full ${lit ? "is-lit" : ""}`}>
        <span aria-hidden className="bomb-cap absolute -top-[9%] left-1/2 h-[14%] w-[26%] -translate-x-1/2 rounded-md" />
        {lit && <span aria-hidden className="spark absolute -top-[22%] left-[58%] size-[14%] rounded-full" />}
        <span className="text-[5.5vmin] font-black tracking-widest text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.8)]">{letters}</span>
      </div>
    </div>
  );
}

function title(room: RoomView, p: FuseView) {
  if (p.phase === "over") return "Bomb squad dismissed";
  if (p.phase === "reveal") return `Round ${p.round} result`;
  return p.turn === room.you ? `You have the bomb! A word with ${p.prompt}` : `${nameOf(room, p.turn)} has the bomb: ${p.prompt}`;
}
