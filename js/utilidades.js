"use strict";

window.BodaARUtils = {
    obtenerMateriales(objeto) {
        if (!objeto || !objeto.material) {
            return [];
        }

        return Array.isArray(objeto.material)
            ? objeto.material
            : [objeto.material];
    },

    asignarMateriales(objeto, materiales) {
        objeto.material = Array.isArray(objeto.material)
            ? materiales
            : materiales[0];
    },

    obtenerDimensionesModelo(modelo) {
        const caja = new THREE.Box3().setFromObject(modelo);
        const dimensiones = new THREE.Vector3();
        const centro = new THREE.Vector3();

        caja.getSize(dimensiones);
        caja.getCenter(centro);

        return {
            caja,
            dimensiones,
            centro,
            dimensionMayor: Math.max(
                dimensiones.x,
                dimensiones.y,
                dimensiones.z
            )
        };
    },

    centrarYNormalizarModelo(modelo, tamano) {
        const datos = this.obtenerDimensionesModelo(modelo);

        if (
            !datos.dimensionMayor ||
            !Number.isFinite(datos.dimensionMayor)
        ) {
            return false;
        }

        const escala = tamano / datos.dimensionMayor;

        modelo.scale.setScalar(escala);

        modelo.position.set(
            -datos.centro.x * escala,
            -datos.centro.y * escala,
            -datos.centro.z * escala
        );

        return true;
    },

    numeroAleatorio(minimo, maximo) {
        return minimo + Math.random() * (maximo - minimo);
    }
};