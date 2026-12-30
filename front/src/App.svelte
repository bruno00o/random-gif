<script lang="ts">
  import "./app.css";
  import Commands from "./components/Commands.svelte";
  import Footer from "./components/Footer.svelte";
  import Hero from "./components/Hero.svelte";
  import { locale } from "./lib/i18n.svelte";

  $effect(() => {
    document.documentElement.lang = locale.lang;
  });
</script>

<Hero />
<Commands />
<Footer />
