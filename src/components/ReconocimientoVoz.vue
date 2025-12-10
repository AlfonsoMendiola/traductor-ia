<script setup>

import { ref, watch } from 'vue'
import { fetchOllama } from '@/api-functions/ollama'

const texto = ref('')
const textoTraducido = ref('')
const ollamaResp = ref('')
const escuchando = ref(false)
const idioma = ref('ja-JP')
let recognition

if ('webkitSpeechRecognition' in window) {
  recognition = new webkitSpeechRecognition()
  recognition.continuous = true
  recognition.interimResults = true
  recognition.lang = idioma.value 

  recognition.onresult = (event) => {
    texto.value = Array.from(event.results).map(result => result[0].transcript).join('')
  }
  recognition.onerror = (err) => console.error('Error:', err)
}

watch(idioma, (val) => {
  if (recognition) recognition.lang = val
})

const iniciar = () => {
  if (!recognition) return alert('SpeechRecognition no soportado')
  recognition.lang = idioma.value
  recognition.start()
  escuchando.value = true
}

const detener = async () => {
  if (!recognition) return
  recognition.stop()
  escuchando.value = false
  
  await traducir()
}

//trauccion en local con ia
const traducir = async() => {
  const traductor = await Translator.create({
    sourceLanguage: `${idioma.value}`,
    targetLanguage: (idioma.value === 'es-MX') ? 'ja-JP' : 'es-MX'
  });

  const result = await traductor.translate(`${texto.value}`);
  textoTraducido.value = result
}


const verificarFrase = async() => {
  ollamaResp.value = ''
  const prompt = `¿esta frase es correcta (explicalo con pocas palabras, totalmente en español y usa furigana para el japonés)?:
                  ${texto.value}`
  await fetchOllama(prompt, (chunk) => {
    ollamaResp.value += chunk
  })
}

</script>

<template>

<div class="mb-3">
  <label for="idioma" class="form-label">Seleccionar idioma</label>
  <select id="idioma" class="form-select" v-model="idioma">
    <option value="ja-JP">日本語 (ja-JP)</option>
    <option value="es-MX">Español (es-MX)</option>
  </select>
</div>


<button v-if="!escuchando" @click="iniciar" class="btn btn-primary"><i class="bi bi-mic-fill"></i> Iniciar</button>
<button v-else @click="detener" class="btn btn-secondary"><i class="bi bi-pause-fill"></i> Detener</button>


<form class="mt-3">
  <div class="mb-3">
    <textarea class="form-control" id="texto" rows="3" v-model="texto"></textarea>
  </div>
</form>

<div class="mb-3">
  <button @click="traducir" class="btn btn-secondary mx-2">traducir</button>
  <button @click="verificarFrase" type="button" class="btn btn-danger" data-bs-toggle="modal" data-bs-target="#verificarModal">Verificar (gpt:cloude)</button>
</div>

<div class="modal fade" id="verificarModal" tabindex="-1" aria-labelledby="verificarModalLabel" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h1 class="modal-title fs-5" id="verificarModalLabel">IA local</h1>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body"> {{ ollamaResp }} </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
      </div>
    </div>
  </div>
</div>
<hr>
<p>{{ textoTraducido }}</p>



</template>