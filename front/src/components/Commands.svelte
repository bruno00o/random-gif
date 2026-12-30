<script lang="ts">
  import { locale } from "../lib/i18n.svelte";

  const t = $derived(locale.t);
</script>

<main>
  <div class="bg-crimson text-white">
    <div class="mx-auto grid max-w-7xl gap-14 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:pb-24">
      {#each [t.send, t.play] as group}
        <section>
          <h2 class="text-3xl leading-tight font-black text-blaze sm:text-4xl">{group.title}</h2>
          <dl class="mt-8 grid gap-8">
            {#each group.commands as command}
              <div>
                <dt class="font-display text-2xl font-extrabold">{command.name}</dt>
                <dd class="mt-2 max-w-[34rem] text-lg leading-relaxed">{command.text}</dd>
              </div>
            {/each}
          </dl>
        </section>
      {/each}
    </div>
  </div>

  <section class="bg-coal text-white">
    <div class="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 lg:py-24">
      <div>
        <h2 class="text-3xl leading-tight font-black sm:text-4xl">{t.data.title}</h2>
        <p class="mt-5 max-w-[30rem] text-lg leading-relaxed">{t.data.text}</p>
      </div>
      <dl class="grid gap-x-10 gap-y-7 sm:grid-cols-2">
        {#each t.data.commands as command}
          <div>
            <dt class="font-display text-xl font-extrabold text-blaze">{command.name}</dt>
            <dd class="mt-1.5 leading-relaxed">{command.text}</dd>
          </div>
        {/each}
      </dl>
    </div>
  </section>
</main>
