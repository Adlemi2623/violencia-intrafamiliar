
/*========================================*/
/* VARIABLES */
/*========================================*/

const formulario = document.getElementById("formulario");

const modal = document.getElementById("modalCarga");
const toast = document.getElementById("toast");

const nivel = document.getElementById("nivel");
const porcentaje = document.getElementById("porcentaje");
const recomendacion = document.getElementById("recomendacion");
const descripcion = document.getElementById("descripcion");

const circulo = document.getElementById("circulo");
const btnTop = document.getElementById("btnTop");

/*========================================*/
/* CÍRCULO */
/*========================================*/

const radio = 85;
const circunferencia = 2 * Math.PI * radio;

circulo.style.strokeDasharray = circunferencia;
circulo.style.strokeDashoffset = circunferencia;

function actualizarCirculo(valor){
    const progreso = circunferencia - (valor / 100) * circunferencia;
    circulo.style.strokeDashoffset = progreso;
}

/*========================================*/
/* TOAST */
/*========================================*/

function mostrarToast(texto){
    toast.innerHTML = texto;
    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

/*========================================*/
/* MODAL */
/*========================================*/

function abrirModal(){
    modal.style.display = "flex";
}

function cerrarModal(){
    modal.style.display = "none";
}

/*========================================*/
/* VALIDACIÓN */
/*========================================*/

function validarFormulario(){
    const selects = document.querySelectorAll("select");

    for (let s of selects){
        if (s.value === ""){
            alert("Por favor responde todas las preguntas.");
            s.focus();
            return false;
        }
    }
    return true;
}

/*========================================*/
/* ENVÍO FORMULARIO */
/*========================================*/

formulario.addEventListener("submit", async function(e){

    e.preventDefault();

    if (!validarFormulario()) return;

    abrirModal();

    const datos = {};
    const formularioDatos = new FormData(formulario);

    formularioDatos.forEach((valor, llave) => {
        datos[llave] = Number(valor);
    });

    try {

        const respuesta = await fetch("/predecir", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        cerrarModal();

        console.log("RESULTADO BACKEND:", resultado);

        actualizarResultado(resultado);
        actualizarGraficas(resultado);

        mostrarToast("Predicción realizada correctamente.");

    } catch (error) {

        cerrarModal();
        mostrarToast("Error al realizar la predicción.");
        console.error(error);
    }

});

/*========================================*/
/* RECOMENDACIÓN */
/*========================================*/

function obtenerRecomendacion(nivel){

    switch(nivel){

        case "Ninguna":
            return "Ambiente saludable en el hogar.";

        case "Leve":
            return "Mejorar comunicación familiar.";

        case "Moderada":
            return "Buscar apoyo profesional.";

        case "Alta":
            return "Buscar ayuda inmediata.";

        default:
            return "Completa la encuesta.";
    }
}

/*========================================*/
/* 🔥 ACTUALIZAR RESULTADO (SOLO AÑADIDO PORCENTAJE) */
/*========================================*/

function actualizarResultado(datos){

    nivel.textContent = datos.nivel;
    porcentaje.textContent = datos.porcentaje + "%";
    descripcion.textContent = datos.descripcion;
    recomendacion.textContent = obtenerRecomendacion(datos.nivel);

    actualizarCirculo(datos.porcentaje);
    cambiarColor(datos.porcentaje);
}

/*========================================*/
/* COLORES */
/*========================================*/

function cambiarColor(valor){

    let color = "#4CAF50";

    if (valor >= 26) color = "#FFC107";
    if (valor >= 51) color = "#FF9800";
    if (valor >= 76) color = "#E53935";

    circulo.style.stroke = color;
}

/*========================================*/
/* GRÁFICAS (TU CÓDIGO ORIGINAL + SIN CAMBIOS) */
/*========================================*/

const grafica1 = document.getElementById("grafica1");

const chartViolencia = new Chart(grafica1,{
    type:"pie",
    data:{
        labels:["Ninguna","Leve","Moderada","Alta"],
        datasets:[{
            data:[38,42,27,15],
            backgroundColor:["#66BB6A","#FFD54F","#FF9800","#E53935"],
            borderWidth:2,
            borderColor:"#FFFFFF"
        }]
    }
});


const grafica2 = document.getElementById("grafica2");

const chartGenero = new Chart(grafica2,{
    type:"bar",
    data:{
        labels:["Hombre","Mujer"],
        datasets:[{
            label:"Nivel promedio",
            data:[1.6,2.3],
            backgroundColor:["#8E5BAA","#C08AD9"]
        }]
    }
});


const grafica3 = document.getElementById("grafica3");

const chartSeguridad = new Chart(grafica3,{
    type:"doughnut",
    data:{
        labels:["Sí","No"],
        datasets:[{
            data:[78,22],
            backgroundColor:["#66BB6A","#E53935"]
        }]
    }
});

/*========================================*/
/* ACTUALIZAR GRÁFICAS (IMPORTANTE) */
/*========================================*/

function actualizarGraficas(datos){

    if(datos.grafica1){
        chartViolencia.data.datasets[0].data = datos.grafica1;
        chartViolencia.update();
    }

    if(datos.grafica2){
        chartGenero.data.datasets[0].data = datos.grafica2;
        chartGenero.update();
    }

    if(datos.grafica3){
        chartSeguridad.data.datasets[0].data = datos.grafica3;
        chartSeguridad.update();
    }
}

/*========================================*/
/* INICIAL */
/*========================================*/

window.addEventListener("load", () => {
    actualizarCirculo(0);
    porcentaje.textContent = "0%";
    nivel.textContent = "Esperando respuestas...";
});