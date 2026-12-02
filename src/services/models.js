/**
 * Data models used across services (documentation only).
 *
 * @typedef {Object} Game               (served by /api/games)
 * @property {number} id
 * @property {string} title
 * @property {string} designer
 * @property {number} year
 * @property {number} minPlayers
 * @property {number} maxPlayers
 * @property {number} playTime          minutes
 * @property {number} complexity        1..5
 * @property {string} category
 * @property {string} mechanic
 * @property {number} rating            0..10
 * @property {number} price             USD
 * @property {string} description
 *
 * @typedef {Object} GameNight          (Firestore: users/{uid}/nights/{id})
 * @property {string} id
 * @property {string} title
 * @property {string} date              "YYYY-MM-DDTHH:mm" (datetime-local)
 * @property {string} location
 * @property {number} players           how many people are coming
 * @property {string} notes
 * @property {number[]} lineup          ordered game ids  <- links the two entities
 * @property {SimulationResult|null} result
 *
 * @typedef {Object} SimulationResult   (produced by nightPlanner.simulateNight)
 * @property {number} score             0..100
 * @property {string} verdict
 * @property {number} totalMinutes
 * @property {number} endsAt            ms timestamp
 * @property {{gameId:number,title:string,start:number,end:number,minutes:number,fits:boolean}[]} agenda
 * @property {string[]} warnings
 * @property {number} simulatedAt
 *
 * @typedef {Object} Favorite           (Firestore: users/{uid}/favorites/{gameId})
 * @property {number} gameId
 */
export {};
