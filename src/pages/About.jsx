export default function About() {
  return (
    <article className="prose">
      <h1>About GameNight</h1>
      <p>GameNight helps groups of friends decide what to play. Search a catalog of 120 board games, save favorites, then plan game nights and check whether the lineup fits the number of players and the time you have.</p>
      <h2>What you can do</h2>
      <ul>
        <li>Search, filter, sort and paginate the catalog. Everything is stored in the URL, so you can share a search.</li>
        <li>Create, edit and delete your own game nights.</li>
        <li>Build a lineup for each night and simulate it: agenda with start times, end time, fit score and warnings.</li>
        <li>Follow your numbers on the dashboard.</li>
        <li>Install the app and keep browsing games when you are offline.</li>
      </ul>
      <h2>Built with</h2>
      <p>React, React Router, Firebase Authentication and Firestore, a serverless Games API on Vercel, and a hand-written service worker.</p>
    </article>
  );
}
