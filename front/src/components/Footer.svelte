<script lang="ts">
  import { locale } from "../lib/i18n.svelte";

  const t = $derived(locale.t.links);
  const links = $derived([
    { href: "/swagger-random-gif", label: t.api },
    { href: "https://github.com/bruno00o/random-gif", label: t.source },
  ]);
</script>

<footer class="bg-coal text-white">
  <nav class="mx-auto flex max-w-7xl flex-wrap gap-x-8 gap-y-1 px-5 pb-12 sm:px-8">
    {#each links as { href, label }}
      <a
        {href}
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-blaze"
      >
        {label}
      </a>
    {/each}
  </nav>
</footer>
