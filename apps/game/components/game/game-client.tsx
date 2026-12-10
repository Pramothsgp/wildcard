"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DARK_COLORS, LIGHT_COLORS, type Color } from "@/game/cards";
import { type GameKind, roomPath } from "@/game/party-meta";
import type { Action, RoomView, ServerMsg } from "@/game/protocol";
import { themeOf } from "@/game/themes";
import { send, useSocket, useSocketStatus } from "@/lib/socket";
import { ActionBar, Btn, LobbyPanel, Modal, RoundModal, SidePanel, TopBar } from "./hud";
import { DrawGame } from "./draw-game";
import { FuseGame } from "./fuse-game";
import { ImposterGame } from "./imposter-game";
import { ParanoiaGame } from "./paranoia-game";
import { sketchFeed } from "./sketch-paint";
import { VillageGame } from "./village-game";
import { RulesPanel } from "./rules";
import { HEX } from "./card-art";
import { useHotkey } from "./keys";
import { TableScene } from "./scene";
import { ReactionBar } from "./social";
import { sound } from "./sound";

type Pick = { cardId: number; color?: Color; needColor: boolean; needTarget: boolean };

/** One table. `kind` is the game in the URL; a code from another game redirects to its own path. */
export function GameClient({ code, kind }: { code: string; kind: GameKind }) {
  const router = useRouter();
  const [room, setRoom] = useState<RoomView | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pick, setPick] = useState<Pick | null>(null);
  const [rules, setRules] = useState(false);
  const status = useSocketStatus();
  const prev = useRef<RoomView | null>(null);

  const onMessage = useCallback((m: ServerMsg) => {
    if (m.t === "welcome") send({ t: "join", code });
    if (m.t === "state" && m.room.code === code) {
      if (m.room.kind !== kind) return router.replace(roomPath(m.room.kind, code));
      setRoom(m.room);
    }
    if (m.t === "board" || m.t === "op" || m.t === "ink") sketchFeed(m);
    if (m.t === "error") setToast(m.message);
    if (m.t === "left") router.push(`/${kind}`);
  }, [code, kind, router]);
  useSocket(onMessage);
  useEffect(() => {
    send({ t: "join", code });
  }, [code]);

  useEffect(() => {
    if (!toast || !room) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast, room]);

  // Sounds for what just changed.
  useEffect(() => {
    const p = prev.current?.game;
    const g = room?.game;
    prev.current = room;
    if (!g || !p) return;
    const pack = themeOf(room!.theme).sound;
    if (g.pile.at(-1)?.id !== p.pile.at(-1)?.id) sound("play", pack);
    if (g.hand.length > p.hand.length) sound("draw", pack);
    if (g.turn === room!.you && p.turn !== room!.you && g.phase === "playing") sound("turn", pack);
    if (g.phase !== "playing" && p.phase === "playing") sound("win", pack);
  }, [room]);
  // Party games: a chime when the phase moves on.
  const lastPhase = useRef<string | null>(null);
  useEffect(() => {
    const ph = room?.party ? `${room.party.round}:${room.party.phase}` : null;
    if (ph && lastPhase.current && ph !== lastPhase.current) sound(room!.party!.phase === "reveal" || room!.party!.phase === "over" ? "win" : "turn", themeOf(room!.theme).sound);
    lastPhase.current = ph;
  }, [room]);

  const act = useCallback((action: Action) => send({ t: "act", action }), []);

  const onPlay = useCallback((cardId: number) => {
    const r = prev.current;
    const g = r?.game;
    const card = g?.hand.find((c) => c.id === cardId);
    if (!r || !g || !card) return;
    const others = r.players.filter((p) => p.id !== r.you && !p.out);
    const needColor = card.face.color === "wild";
    const needTarget = r.rules.sevenZero && card.face.value === "7" && others.length > 1;
    if (needColor || needTarget) setPick({ cardId, needColor, needTarget });
    else act({ type: "play", cardId });
  }, [act]);

  const onDraw = useCallback(() => {
    const g = prev.current?.game;
    if (g && g.turn === prev.current!.you && g.drawn === null) act({ type: "draw" });
  }, [act]);

  if (!room) {
    return (
      <div className="grid h-dvh place-items-center bg-[#0a0705] text-white/80">
        {toast ? (
          <div className="space-y-4 text-center">
            <p className="text-lg font-semibold">{toast}</p>
            <p className="text-sm text-white/60">The table may have finished or closed.</p>
            <div className="flex justify-center gap-2">
              <Btn onClick={() => router.push(`/${kind}`)}>Back to lobby</Btn>
              <Btn variant="ghost" onClick={() => router.push(`/${kind}/history/${code}`)}>See its game log</Btn>
            </div>
          </div>
        ) : (
          <p className="animate-pulse">{status === "open" ? `Joining table ${code}...` : "Connecting..."}</p>
        )}
      </div>
    );
  }

  const g = room.game;
  const palette = g?.side === "dark" ? DARK_COLORS : LIGHT_COLORS;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#0a0705] text-white select-none">
      {room.kind === "wildcard" ? <Table room={room} onPlay={onPlay} onDraw={onDraw} /> : room.kind === "imposter" ? <ImposterGame room={room} /> : room.kind === "draw" ? <DrawGame room={room} /> : room.kind === "paranoia" ? <ParanoiaGame room={room} /> : room.kind === "fuse" ? <FuseGame room={room} /> : <VillageGame room={room} />}
      <TopBar room={room} status={status} onRules={() => setRules(true)} />
      <SidePanel room={room} />
      {room.status === "lobby" && <LobbyPanel room={room} onRules={() => setRules(true)} />}
      {rules && <RulesPanel room={room} onClose={() => setRules(false)} />}
      {g && g.phase === "playing" && room.status === "playing" && <ActionBar room={room} act={act} />}
      {room.status === "playing" && <ReactionBar pack={themeOf(room.theme).sound} />}
      {g && g.phase !== "playing" && <RoundModal room={room} />}
      {room.status === "abandoned" && (
        <Modal title="Table closed">
          <p className="text-white/70">This game has ended. It is saved in your history.</p>
          <Btn onClick={() => router.push(`/${kind}`)}>Back to lobby</Btn>
        </Modal>
      )}
      {pick && (
        <Modal title={pick.needColor && !pick.color ? "Pick a colour" : "Swap hands with"} onClose={() => setPick(null)}>
          {pick.needColor && !pick.color ? (
            <div className="grid grid-cols-2 gap-3">
              {palette.map((c, i) => (
                <Btn
                  key={c}
                  variant="ghost"
                  kbd={String(i + 1)}
                  aria-label={c}
                  className="h-20 capitalize text-base text-white shadow-lg ring-2 ring-white/10 hover:scale-105 hover:ring-white"
                  style={{ background: HEX[c] }}
                  onClick={() => {
                    if (pick.needTarget) setPick({ ...pick, color: c });
                    else { act({ type: "play", cardId: pick.cardId, color: c }); setPick(null); }
                  }}
                >
                  {c}
                </Btn>
              ))}
            </div>
          ) : (
            <div className="grid gap-2">
              {room.players.filter((p) => p.id !== room.you && !p.out).map((p, i) => (
                <Btn key={p.id} variant="ghost" kbd={i < 9 ? String(i + 1) : undefined} onClick={() => { act({ type: "play", cardId: pick.cardId, color: pick.color, target: p.id }); setPick(null); }}>
                  {p.name} · {p.count} cards
                </Btn>
              ))}
            </div>
          )}
        </Modal>
      )}
      {toast && (
        <div role="status" className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 rounded-full bg-red-500/90 px-4 py-2 text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

function Table({ room, onPlay, onDraw }: { room: RoomView; onPlay: (id: number) => void; onDraw: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<TableScene | null>(null);
  const cbs = useRef({ onPlay, onDraw });
  cbs.current = { onPlay, onDraw };

  useEffect(() => {
    const s = new TableScene(host.current!, {
      onPlay: (id) => cbs.current.onPlay(id),
      onDraw: () => cbs.current.onDraw(),
    });
    scene.current = s;
    return () => s.dispose();
  }, []);
  useEffect(() => {
    scene.current?.update(room);
  }, [room]);
  useHotkey("ArrowLeft", () => scene.current?.step(-1));
  useHotkey("ArrowRight", () => scene.current?.step(1));
  // Enter throws the raised card; with none raised it raises the first one.
  useHotkey("Enter", () => {
    const id = scene.current?.selected;
    if (id != null) cbs.current.onPlay(id);
    else scene.current?.step(1);
  });

  return (
    <>
      <div ref={host} className="table-room absolute inset-0 touch-none" aria-label="Game table. Drag to turn, scroll or pinch to zoom." />
      {/* Outside the canvas host, so pressing these never drags the camera. */}
      <div className="absolute bottom-20 right-3 z-10 flex flex-col gap-2 sm:bottom-3">
        <Btn variant="ghost" className="px-3" aria-label="Zoom in" onClick={() => scene.current?.zoom(0.8)}>+</Btn>
        <Btn variant="ghost" className="px-3" aria-label="Zoom out" onClick={() => scene.current?.zoom(1.25)}>−</Btn>
        <Btn variant="ghost" className="px-3 text-xs" onClick={() => scene.current?.resetView()}>Reset view</Btn>
      </div>
    </>
  );
}
