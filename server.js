const express = require('express')
const axios = require('axios')

const app = express()
const PORT = process.env.PORT || 3000

const NASA_API_KEY = '7fC7Sqf2fGZDGiwweHcz1P226aBJXfBNqlLR73E8'

app.use(express.json())

app.get('/api/jornada-espacial', async (req, res) => {
  try {
    const spacexResponse = await axios.get(
      'https://api.spacexdata.com/v4/launches/past'
    )

    const ultimosLancamentos = spacexResponse.data.slice(-50)

    const promisesAPOD = ultimosLancamentos.map(launch => {
      const launchDate = new Date(launch.date_utc).toISOString().split('T')[0]

      return axios
        .get(
          `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}&date=${launchDate}`
        )
        .then(response => response.data.url)
        .catch(error => {
          console.error(
            `Erro ao buscar APOD para a data ${launchDate}:`,
            error.message
          )
          return null
        })
    })

    const apodURL = await Promise.all(promisesAPOD)

    const lancamentosComAPOD = ultimosLancamentos.map((launch, index) => ({
      missao: launch.name,
      data: new Date(launch.date_utc).toLocaleDateString('pt-br'),
      link_wikipedia: launch.links.wikipedia,
      apod: apodURL[index]
    }))

    res.json(lancamentosComAPOD)
  } catch (error) {
    console.error('erro ao buscar APIs:', error.message)
    res.status(500).json({
      erro: 'não foi possivel buscar dados. Verifique as APIs e a sua key'
    })
  }
})

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`)
})
