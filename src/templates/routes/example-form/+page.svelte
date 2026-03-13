<script lang="ts">
  import ExampleForm from "$lib/forms/ExampleForm.svelte";

  let { data } = $props();
</script>

<div class="mx-auto max-w-md py-12">
  <h1 class="mb-6 text-2xl font-bold">Example Form</h1>
  <ExampleForm data={data.form} />
</div>
