import type { Actions, PageServerLoad } from "./$types";
import { superValidate, fail, message } from "sveltekit-superforms";
import { zod } from "sveltekit-superforms/adapters";
import { exampleFormSchema } from "$lib/forms/schema.js";

export const load: PageServerLoad = async () => {
  return {
    form: await superValidate(zod(exampleFormSchema)),
  };
};

export const actions: Actions = {
  default: async ({ request }) => {
    const form = await superValidate(request, zod(exampleFormSchema));

    if (!form.valid) {
      return fail(400, { form });
    }

    // TODO: Process form data here
    return message(form, "Form submitted successfully!");
  },
};
