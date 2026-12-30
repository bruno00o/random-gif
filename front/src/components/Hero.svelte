<script lang="ts">
  import { onMount } from "svelte";
  import { createFire, type Fire } from "../lib/fire";
  import { createDeck, type Round } from "../lib/gifs";
  import { locale } from "../lib/i18n.svelte";
  import Game from "./Game.svelte";

  const INSTALL_URL =
    "https://discord.com/api/oauth2/authorize?client_id=1165309452845596855&scope=applications.commands";
  const LOAD_TIMEOUT_MS = 15000;

  const draw = createDeck();
  const t = $derived(locale.t);

  let hero: HTMLElement;
  let canvas: HTMLCanvasElement;
  let screen = $state<HTMLElement>();
  let fire: Fire | undefined;
  let round = $state.raw<Round>();
  let failed = $state(false);
  let busy = $state(true);

  const load = (url: string): Promise<boolean> =>
    new Promise((resolve) => {
      const image = new Image();
      const timer = setTimeout(() => resolve(false), LOAD_TIMEOUT_MS);
      const settle = (loaded: boolean) => {
        clearTimeout(timer);
        resolve(loaded);
      };
      image.onload = () => settle(true);
      image.onerror = () => settle(false);
      image.src = url;
    });

  const burn = async () => {
    if (!fire || !screen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = hero.getBoundingClientRect();
    const target = screen.getBoundingClientRect();
    await fire.burn({
      left: target.left - frame.left,
      right: target.right - frame.left,
      top: target.top - frame.top,
    });
  };

  const reroll = async () => {
    busy = true;
    const next = draw();
    const [loaded] = await Promise.all([load(next.url), burn()]);
    round = next;
    failed = !loaded;
    busy = false;
    fire?.cool();
  };

  onMount(() => {
    const flames = createFire(canvas);
    fire = flames;
    const observer = new ResizeObserver(([entry]) =>
      flames.resize(entry.contentRect.width, entry.contentRect.height),
    );
    observer.observe(canvas);
    flames.resize(canvas.clientWidth, canvas.clientHeight);
    void reroll();

    return () => {
      observer.disconnect();
      flames.destroy();
    };
  });
</script>

<header bind:this={hero} class="relative overflow-hidden bg-blaze text-coal">
  <canvas
    bind:this={canvas}
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 z-10 size-full [image-rendering:pixelated]"
  ></canvas>

  <div class="mx-auto max-w-7xl px-5 pb-36 sm:px-8 lg:pb-40">
    <div class="relative z-20 flex items-center justify-between py-5">
      <p class="flex items-center gap-3 font-display text-xl font-extrabold">
        <img src="/random-gif.png" alt="" width="44" height="44" class="size-11" />
        random-gif
      </p>
      <button
        type="button"
        class="min-h-11 px-2 font-semibold underline decoration-2 underline-offset-4 hover:decoration-4"
        lang={locale.lang === "fr" ? "en" : "fr"}
        onclick={locale.toggle}
      >
        {t.switchLang}
      </button>
    </div>

    <div class="grid gap-10 pt-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
      <div class="relative z-20">
        <h1
          class="text-[clamp(2.75rem,6.4vw,5.5rem)] leading-[0.95] font-black tracking-tight [font-stretch:80%]"
        >
          {#each t.title as sentence}
            <span class="block">{sentence}{" "}</span>
          {/each}
        </h1>
        <p class="mt-6 max-w-[29rem] text-lg leading-relaxed font-medium">{t.intro}</p>
        <a
          href={INSTALL_URL}
          target="_blank"
          rel="noopener noreferrer"
          class="mt-8 inline-flex min-h-14 items-center bg-crimson px-7 font-display text-lg font-extrabold text-white hover:bg-coal"
        >
          {t.install}
        </a>
        <p class="mt-3 max-w-[29rem]">{t.installHint}</p>
      </div>

      <Game {round} {failed} {busy} onreroll={reroll} bind:screen />
    </div>
  </div>
</header>
