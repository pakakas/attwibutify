export default {
  name: "attwind",
  setup(build) {
    // Registrasi ATTR_NAMES + generate CSS dilakukan di transformSvelte.ts (dipanggil
    // dari onLoad bun-plugin-svelte lewat patchSveltePlugin).
    build.onStart(() => {
      console.log("attwind plugin: start");
    });
  },
};
