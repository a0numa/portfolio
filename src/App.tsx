import "./App.css";
import { Profile } from "./Profile.tsx";
import { AiFillGithub, AiFillTwitterCircle } from "react-icons/ai";
import icon from "./assets/icon.jpg";

const links = [
  {
    image: <AiFillTwitterCircle />,
    url: "https://x.com/iPhonedakedayo",
    name: "Twitter",
  },
  {
    image: <AiFillGithub />,
    url: "https://github.com/a0numa",
    name: "GitHub",
  },
];

function App() {
  return (
    <div className="site">
      <header className="site-header">
        <span className="site-header__mark">portfolio</span>
        <nav className="site-header__nav" aria-label="ページ内リンク">
          <a href="#about">わたし</a>
          <a href="#works">じっせき</a>
        </nav>
      </header>

      <Profile
        icon={icon}
        greet="さくせうとちゅう"
        name="ふわーりあーりあん"
        career={["マイコンカー", "Web Dev"]}
        links={links}
        birthdate="2006/10/18"
      />

      <section id="works" className="section works">
        <p className="section__label">Works</p>
        <h2 className="section__title">じっせき</h2>
        <p className="section__text">
          つくったものや関わったことは、ここに少しずつ載せていく予定です。
        </p>
        <div className="works__empty">
          <strong>ただいま準備中</strong>
          マイコンカーや Web の制作物が並ぶ場所です。もうしばらくお待ちを。
        </div>
      </section>

      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()} <span>ふわーりあーりあん</span>
        </p>
      </footer>
    </div>
  );
}

export default App;
