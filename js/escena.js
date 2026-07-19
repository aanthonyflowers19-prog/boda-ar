"use strict";

AFRAME.registerComponent("control-escena-ar", {
    init() {
        this.marcadorVisible = false;

        this.el.addEventListener("markerFound", () => {
            this.marcadorVisible = true;
            document.body.classList.add("marcador-detectado");
        });

        this.el.addEventListener("markerLost", () => {
            this.marcadorVisible = false;
            document.body.classList.remove("marcador-detectado");
        });
    }
});


function ajustarPantallaAR() {
    const video =
        document.querySelector("#arjs-video, video");

    const canvas =
        document.querySelector(".a-canvas, canvas");

    const escena =
        document.querySelector("a-scene");

    if (video) {
        video.style.setProperty(
            "width",
            "100vw",
            "important"
        );

        video.style.setProperty(
            "height",
            "100vh",
            "important"
        );

        video.style.setProperty(
            "object-fit",
            "cover",
            "important"
        );
    }

    if (canvas) {
        canvas.style.setProperty(
            "width",
            "100vw",
            "important"
        );

        canvas.style.setProperty(
            "height",
            "100vh",
            "important"
        );
    }

    if (escena) {
        escena.style.setProperty(
            "width",
            "100vw",
            "important"
        );

        escena.style.setProperty(
            "height",
            "100vh",
            "important"
        );
    }
}


window.addEventListener("load", () => {
    ajustarPantallaAR();

    const intervalo = window.setInterval(
        ajustarPantallaAR,
        BODA_AR_CONFIG.pantalla.intervaloAjusteInicial
    );

    window.setTimeout(() => {
        window.clearInterval(intervalo);
        ajustarPantallaAR();
    }, BODA_AR_CONFIG.pantalla.duracionAjusteInicial);
});


window.addEventListener(
    "resize",
    ajustarPantallaAR
);


window.addEventListener(
    "orientationchange",
    () => {
        window.setTimeout(
            ajustarPantallaAR,
            300
        );
    }
);