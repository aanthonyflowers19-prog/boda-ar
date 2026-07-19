"use strict";

window.addEventListener("load", () => {
    console.log(
        "BODA-AR iniciada correctamente."
    );

    const escena =
        document.querySelector("a-scene");

    if (!escena) {
        console.error(
            "No se encontró la escena A-Frame."
        );

        return;
    }

    escena.addEventListener("loaded", () => {
        console.log(
            "Escena A-Frame lista."
        );
    });
});