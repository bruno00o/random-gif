<script lang="ts">
  import { isAnswer, type Round } from "../lib/gifs";
  import { locale } from "../lib/i18n.svelte";

  type Props = {
    round: Round | undefined;
    failed: boolean;
    busy: boolean;
    onreroll: () => Promise<void>;
    screen: HTMLElement | undefined;
  };

  let { round, failed, busy, onreroll, screen = $bindable() }: Props = $props();

  let guess = $state("");
  let hints = $state(0);
  let outcome = $state<"playing" | "wrong" | "won" | "lost">("playing");
  let rerollButton: HTMLButtonElement;

  const t = $derived(locale.t.game);
  const word = $derived(round?.word[locale.lang] ?? "");
  const over = $derived(outcome === "won" || outcome === "lost");
  const letters = $derived([...word].map((letter, index) => (over || index < hints ? letter : "")));
  const message = $derived.by(() => {
    if (failed) return t.failed;
    if (outcome === "won") return t.won(word);
    if (outcome === "lost") return t.lost(word);
    if (outcome === "wrong") return t.wrong;
    if (!word) return "";
    return hints > 0 ? t.startsWith(word.slice(0, hints), word.length) : t.letters(word.length);
  });

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!round || !guess.trim()) return;
    outcome = isAnswer(round, guess) ? "won" : "wrong";
    guess = "";
    if (outcome === "won") rerollButton.focus();
  };

  const hint = () => {
    hints += 1;
    outcome = hints >= word.length ? "lost" : "playing";
    if (outcome === "lost") rerollButton.focus();
  };

  const reroll = async () => {
    await onreroll();
    guess = "";
    hints = 0;
    outcome = "playing";
  };
</script>

<section aria-labelledby="question" aria-busy={busy} class="text-white">
  <div bind:this={screen} class="aspect-[4/3] bg-coal lg:aspect-[3/2]">
    {#if round && !failed}
      <img
        src={round.url}
        alt={t.alt}
        class="size-full"
        class:object-contain={round.whole}
        class:object-cover={!round.whole}
      />
    {/if}
  </div>

  <div class="relative z-20 bg-coal p-5 sm:p-7">
    <h2 id="question" class="text-xl font-extrabold sm:text-2xl">{t.question}</h2>

    <div aria-hidden="true" class="mt-2 flex h-11 max-w-full gap-1.5 sm:gap-2">
      {#each letters as letter}
        <span
          class="flex w-9 min-w-0 items-end justify-center border-b-4 pb-0.5 font-display text-3xl leading-none font-black"
          class:border-blaze={letter}
          class:text-blaze={letter}
          class:border-white={!letter}
        >
          {letter}
        </span>
      {/each}
    </div>

    <div class="mt-3 flex flex-wrap items-center justify-between gap-x-6">
      <p role="status" class="min-h-6">{message}</p>
      <a
        href="https://klipy.com"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:text-blaze"
      >
        {t.credit}
      </a>
    </div>

    <div class="mt-2 flex flex-wrap gap-3">
      <form class="flex min-w-0 basis-full xl:flex-1" onsubmit={submit}>
        <label for="guess" class="sr-only">{t.answer}</label>
        <input
          id="guess"
          bind:value={guess}
          disabled={over || busy || failed}
          placeholder={t.answer}
          maxlength="30"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
          class="h-12 w-full min-w-0 bg-white px-4 text-base text-coal placeholder:text-coal/65 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={over || busy || failed}
          class="h-12 bg-blaze px-5 font-bold text-coal hover:bg-white disabled:opacity-50"
        >
          {t.guess}
        </button>
      </form>
      <button
        type="button"
        disabled={over || busy || failed}
        class="h-12 flex-1 border-2 border-white px-5 font-bold hover:bg-white hover:text-coal disabled:opacity-50 xl:flex-none"
        onclick={hint}
      >
        {t.hint}
      </button>
      <button
        type="button"
        bind:this={rerollButton}
        aria-disabled={busy}
        class="h-12 flex-1 bg-flame px-5 font-bold text-coal hover:bg-white xl:flex-none"
        onclick={() => !busy && reroll()}
      >
        {t.reroll}
      </button>
    </div>
  </div>
</section>
