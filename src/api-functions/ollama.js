import { API_OLLAMA } from '../config/env'

const fetchOllama = async (prompt, onChunk) => {
  const response = await fetch(API_OLLAMA, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-oss:20b-cloud',
      prompt: `${prompt}`,
      stream: true
    })
  })


  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break;

      const chunk = decoder.decode(value, { stream: true })
      
      const lines = chunk.split('\n').filter(line => line.trim() !== '')
      
      for (const line of lines) {
        try {
          const json = JSON.parse(line)
          
          if (json.response) onChunk(json.response);
          
          if (json.done) return json;
        } catch (e) {
          console.warn('Error parsing JSON:', e)
        }
      }
    }

  

}


export { fetchOllama }

