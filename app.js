// Referencias de elementos del DOM
const textInput = document.getElementById("text-input"); //variable del área de texto
const voiceSelect = document.getElementById("voice-select");
const speedSlider = document.getElementById("speed-slider");
const pitchSlider = document.getElementById("pitch-slider");
const speedValue = document.getElementById("speed-value");
const pitchValue = document.getElementById("pitch-value");
const speakBtn = document.getElementById("speak-btn");
const stopBtn = document.getElementById("stop-btn");
const charCount = document.getElementById("char-count"); //variable del elemento donde se ve el contador de caracteres
const status = document.getElementById("status");
const statusText = document.getElementById("status-text");

//acceder a la API y crear un array para tener todas las voces del sistema
const synth = window.speechSynthesis;
let voices = [];

//función para cargar las voces.
function loadVoices() {
  voices = synth.getVoices(); //Función para obtener el array con todas las voces del sistema
  if (voices.length === 0) {
    return; //comprobamos si esta vacio porque algunos navegadores cargan de manera asincrona las voces, la primera vez que le lllamemos podria estar vacia
  }

  //hacer el desplegable y eliminar opciones que ya esten de existentes
  const voiceSelect = document.getElementById("voice-select");
  voiceSelect.innerHTML = "";

  //bucle para recorrer cada opción y crear un elemento para la opción. Se guarda un index como valor y mostrar el nombre con su idioma
  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });
  console.log(`Se cargaron ${voices.length} voces`);
}

//función del contador. obtener longitud del texto y actualizar la pantalla
function updateCharCount() {
  const count = textInput.value.length;
  charCount.textContent = count;
}

//función principal -> pasa el texto a voz
function speak() {
  //pillar el text del input y guardarlo en una variable usando trim para quitar espacios
  const text = textInput.value.trim();
  //comprobar que no este vacio y si lo esta lo devolvemos hasta que ponga algo, dandole una alrtea si no pone nada
  if (!text) {
    alert("Introduce texto porfa que si no no puedes probar el proyecto jaja");
    return;
  }

  //creo este objeto que representa el texto que se tiene que reproducir
  const utterance = new SpeechSynthesisUtterance(text);
  // configurar la voz seleccionada. Pillamos el índice del menú desplegable y con este buscamos el objeto de voz real.
  const selectedVoiceIndex = voiceSelect.value;
  if (selectedVoiceIndex !== "") {
    utterance.voice = voices[selectedVoiceIndex];
  }
  //configurar parámetros de voz (rate que es velocidad y pitch que es el agudo o grave)
  utterance.rate = parseFloat(speedSlider.value);
  utterance.pitch = parseFloat(pitchSlider.value);
  utterance.volume = 1.0;
  //GESTIONAR EVENTOS. cuando empiece el habla, se tiene que actualizar la interfaz del usuario para indicar que está hablando y desactivar el botón de hablar
  utterance.onstart = () => {
    status.classList.add("speaking");
    statusText.textContent = "Hablando...";
    speakBtn.disabled = true;
    stopBtn.disabled = false;
  };
  //volvemos a poner todo en preparacion
  utterance.onend = () => {
    status.classList.remove("speaking");
    statusText.textContent = "Listo";
    speakBtn.disabled = false;
    stopBtn.disabled = true;
  };
  //gestion de errores por si el navegador no puede sintetizar el texto
  utterance.onerror = (event) => {
    console.error("Error: ", event);
    statusText.textContent = "Ha ocurrido un error";
    speakBtn.disabled = false;
    stopBtn.disabled = true;
  };
  // empezar a hablar pero antes cancelar cualquier discurso en curso para que no se solape
  if (synth.speaking) {
    synth.cancel();
  }
  synth.speak(utterance);
}

//función para cancelar discurso y actualizar la interfaz
function stop() {
  // llamar asyntcancel
  synth.cancel();
  //actualcar texto
  status.classList.remove("speaking");
  statusText.textContent = "Parado";

  //resetear estado de botones
  speakBtn.disabled = false;
  stopBtn.disabled = true;
} // Actualiza los valores de velocidad y tono.
function updateSliders() {
  speedValue.textContent = speedSlider.value;
  pitchValue.textContent = pitchSlider.value;
}
// Inicializa la aplicación y configura los eventos.
function init() {
  // Carga las voces disponibles.
  loadVoices();

  // Actualiza las voces cuando el navegador las tenga listas.
  synth.addEventListener("voiceschanged", loadVoices);

  // Actualiza el contador al escribir.
  textInput.addEventListener("input", updateCharCount);

  // Inicia y detiene la lectura.
  speakBtn.addEventListener("click", speak);
  stopBtn.addEventListener("click", stop);
  // Actualiza los valores de los sliders al moverlos.
  speedSlider.addEventListener("input", updateSliders);
  pitchSlider.addEventListener("input", updateSliders);
  // Inicializa la interfaz.
  updateCharCount();
  updateSliders();
  stopBtn.disabled = true;
}

// iniciar cuando el DOM esta listo ya
document.addEventListener("DOMContentLoaded", init);
