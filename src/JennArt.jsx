import ViewportVideo from './components/ViewportVideo.jsx';
import './jenn-art.css';
import CreatorDisplayOrbit from './components/CreatorDisplayOrbit.jsx';

const exhibits = [
  {title:'HeroClix', description:'HeroClix-inspired character showcase.', icon:'✦', video:'/static/JennHeroClixIntro.webm', caption:'HeroClix character showcase'},
  {title:'Jenn or Treat', description:'Seasonal character art.', icon:'◇', video:'/static/JennOrTreat2.webm'},
  {title:'Jenn’s Toon', description:'✨ A Jenn Original! Check it out! ✨ An AI animation created by Jenn.', icon:'✧', video:'/static/JennToon.webm', poster:'/static/JennToon.webp', caption:'✨ A Jenn Original! Check it out! ✨'},
  {title:'From Sketch to Life', description:'Jenn’s animated portrait blends illustration with a fully rendered character.', icon:'✦', video:'/static/JennArtPortrait01.mp4', poster:'/static/JennArtPortrait01.webp', caption:'From Sketch to Life · A Jenn Original!'},
  {title:'Gentle Strength', description:'A gentle fantasy scene featuring a woman and a lion. An original AI animation by Jenn.', icon:'✦', video:'/static/JennArtLion01.mp4', poster:'/static/JennArtLion01.webp', caption:'Gentle Strength · A Jenn Original!'},
  {title:'Holiday Sparkle', description:'A festive Christmas character portrait animated by Jenn.', icon:'❄', video:'/static/JennArtHoliday01.mp4', poster:'/static/JennArtHoliday01.webp', caption:'Holiday Sparkle · A Jenn Original!'}
];

export default function JennArt() {
  return (
    <div className="jenn-art">
      <section>
        <p className="jenn-art__eyebrow">WILDCARD DEV · ART</p>
        <ViewportVideo className="jenn-art__intro" src="/static/JennArtGalleryOptimized.webm" poster="/static/JennArtGalleryIntroPoster.webp" loop budgeted respectReducedMotion aria-label="Jenn art gallery introduction" />
        <h1>Jenn’s Art</h1>
        <p><a href="mailto:Jenn@WildCardDEV.com">Jenn@WildCardDEV.com</a></p>
        <p>Explore Jenn’s original AI animations, HeroClix-inspired characters and creative artwork.</p>
        <div id="jenn-exhibits"><CreatorDisplayOrbit name="Jenn" symbol="✦" slideshow videoCards liveTiles items={exhibits} /></div>
        <div className="jenn-art__grid">
          {exhibits.map(exhibit => (
            <figure key={exhibit.video}>
              <ViewportVideo src={exhibit.video} poster={exhibit.poster} loop budgeted respectReducedMotion aria-label={exhibit.title} />
              <figcaption>{exhibit.caption || exhibit.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
