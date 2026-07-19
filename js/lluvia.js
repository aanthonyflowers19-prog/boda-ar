"use strict";

AFRAME.registerComponent("preparar-hoja-plana", {
    schema: {
        tamano: {
            type: "number",
            default: BODA_AR_CONFIG.hojas.tamanoFisico
        },

        color: {
            type: "color",
            default: "#C95022"
        },

        opacidad: {
            type: "number",
            default: 1
        }
    },

    init() {
        this.el.addEventListener("model-loaded", () => {
            const modelo = this.el.getObject3D("mesh");

            if (!modelo) {
                console.error(
                    "No se encontró la geometría de hoja.glb."
                );

                return;
            }

            modelo.traverse((objeto) => {
                if (!objeto.isMesh) {
                    return;
                }

                const materialesOriginales =
                    BodaARUtils.obtenerMateriales(objeto);

                const materialesNuevos =
                    materialesOriginales.map((materialOriginal) => {
                        if (!materialOriginal) {
                            return null;
                        }

                        const material = materialOriginal.clone();

                        material.color.set(this.data.color);
                        material.side = THREE.DoubleSide;
                        material.metalness = 0;
                        material.roughness = 0.92;
                        material.transparent =
                            this.data.opacidad < 1;
                        material.opacity = this.data.opacidad;
                        material.depthWrite =
                            this.data.opacidad >= 1;
                        material.needsUpdate = true;

                        return material;
                    });

                BodaARUtils.asignarMateriales(
                    objeto,
                    materialesNuevos
                );

                objeto.frustumCulled = true;
            });

            const modeloValido =
                BodaARUtils.centrarYNormalizarModelo(
                    modelo,
                    this.data.tamano
                );

            if (!modeloValido) {
                console.error(
                    "El modelo hoja.glb tiene dimensiones inválidas."
                );

                return;
            }

            this.el.emit("hoja-lista");
        });

        this.el.addEventListener("model-error", (evento) => {
            console.error(
                "No fue posible cargar hoja.glb:",
                evento.detail
            );
        });
    }
});


AFRAME.registerComponent("caida-paralela", {
    schema: {
        xInicial: {
            type: "number",
            default: 0
        },

        yProfundidad: {
            type: "number",
            default: 0.30
        },

        zInicial: {
            type: "number",
            default: -1.30
        },

        zFinal: {
            type: "number",
            default: 1.35
        },

        duracion: {
            type: "number",
            default: 7000
        },

        retraso: {
            type: "number",
            default: 0
        },

        deriva: {
            type: "number",
            default: 0.15
        }
    },

    init() {
        this.preparada = false;
        this.inicioAnimacion = 0;

        this.el.addEventListener("hoja-lista", () => {
            this.preparada = true;
            this.reiniciar(0, true);
        });
    },

    reiniciar(tiempo, usarRetrasoInicial = false) {
        this.inicioAnimacion = tiempo;

        this.retrasoActual = usarRetrasoInicial
            ? this.data.retraso
            : BodaARUtils.numeroAleatorio(0, 900);

        this.xActual =
            this.data.xInicial +
            BodaARUtils.numeroAleatorio(-0.07, 0.07);

        this.desplazamientoX =
            BodaARUtils.numeroAleatorio(
                -this.data.deriva,
                this.data.deriva
            );

        this.frecuenciaBalanceo =
            BodaARUtils.numeroAleatorio(1.5, 3.3);

        this.amplitudBalanceo =
            BodaARUtils.numeroAleatorio(0.025, 0.07);

        this.rotacionInicial =
            BodaARUtils.numeroAleatorio(0, 360);

        this.velocidadRotacion =
            BodaARUtils.numeroAleatorio(140, 360);

        this.el.object3D.visible = false;

        this.el.object3D.position.set(
            this.xActual,
            this.data.yProfundidad,
            this.data.zInicial
        );
    },

    tick(tiempo) {
        if (!this.preparada) {
            return;
        }

        const transcurrido =
            tiempo - this.inicioAnimacion;

        if (transcurrido < this.retrasoActual) {
            return;
        }

        this.el.object3D.visible = true;

        const tiempoActivo =
            transcurrido - this.retrasoActual;

        const progreso =
            tiempoActivo / this.data.duracion;

        if (progreso >= 1) {
            this.reiniciar(tiempo);
            return;
        }

        const posicionZ = THREE.MathUtils.lerp(
            this.data.zInicial,
            this.data.zFinal,
            progreso
        );

        const derivaHorizontal =
            this.desplazamientoX * progreso;

        const balanceo = Math.sin(
            progreso *
            Math.PI *
            2 *
            this.frecuenciaBalanceo
        ) * this.amplitudBalanceo;

        this.el.object3D.position.set(
            this.xActual +
                derivaHorizontal +
                balanceo,

            this.data.yProfundidad,

            posicionZ
        );

        const giroZ =
            this.rotacionInicial +
            (tiempoActivo / 1000) *
            this.velocidadRotacion;

        this.el.object3D.rotation.set(
            THREE.MathUtils.degToRad(-90),
            0,
            THREE.MathUtils.degToRad(giroZ)
        );
    }
});


AFRAME.registerComponent("lluvia-profundidad", {
    schema: {
        cantidad: {
            type: "int",
            default: 10
        },

        profundidad: {
            type: "number",
            default: 0.30
        },

        velocidadMinima: {
            type: "number",
            default: 6000
        },

        velocidadMaxima: {
            type: "number",
            default: 8500
        },

        anchoZona: {
            type: "number",
            default: 2.50
        },

        inicioZ: {
            type: "number",
            default: -1.25
        },

        finalZ: {
            type: "number",
            default: 1.35
        },

        deriva: {
            type: "number",
            default: 0.15
        },

        opacidad: {
            type: "number",
            default: 1
        },

        desfaseMaximo: {
            type: "number",
            default: 7000
        }
    },

    init() {
        for (
            let indice = 0;
            indice < this.data.cantidad;
            indice++
        ) {
            this.crearHoja(indice);
        }
    },

    crearHoja(indice) {
        const hoja =
            document.createElement("a-entity");

        const mitadAncho =
            this.data.anchoZona / 2;

        const posicionX =
            BodaARUtils.numeroAleatorio(
                -mitadAncho,
                mitadAncho
            );

        const duracion =
            BodaARUtils.numeroAleatorio(
                this.data.velocidadMinima,
                this.data.velocidadMaxima
            );

        const retrasoBase =
            (indice / this.data.cantidad) *
            this.data.desfaseMaximo;

        const retraso =
            retrasoBase +
            BodaARUtils.numeroAleatorio(0, 700);

        const color =
            BODA_AR_CONFIG.hojas.colores[
                indice %
                BODA_AR_CONFIG.hojas.colores.length
            ];

        hoja.setAttribute(
            "gltf-model",
            "#modelo-hoja"
        );

        hoja.setAttribute(
            "preparar-hoja-plana",
            [
                `tamano: ${BODA_AR_CONFIG.hojas.tamanoFisico}`,
                `color: ${color}`,
                `opacidad: ${this.data.opacidad}`
            ].join("; ")
        );

        hoja.setAttribute(
            "caida-paralela",
            [
                `xInicial: ${posicionX}`,
                `yProfundidad: ${this.data.profundidad}`,
                `zInicial: ${this.data.inicioZ}`,
                `zFinal: ${this.data.finalZ}`,
                `duracion: ${duracion}`,
                `retraso: ${retraso}`,
                `deriva: ${this.data.deriva}`
            ].join("; ")
        );

        this.el.appendChild(hoja);
    }
});