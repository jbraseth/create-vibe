<script lang="ts">
  import { DotLottieSvelte } from "@lottiefiles/dotlottie-svelte";

  let { src = "", loop = true, autoplay = true } = $props();
</script>

<div class="flex items-center justify-center">
  <DotLottieSvelte {src} {loop} {autoplay} style="width: 300px; height: 300px;" />
</div>
