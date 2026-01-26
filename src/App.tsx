import "./App.css";
import { Profile } from "./Profile.tsx";
import { AiFillGithub, AiFillTwitterCircle } from "react-icons/ai";
import icon from "./assets/icon.jpg";

function App() {
  return (
    <main>
      <Profile
        icon={icon}
        greet="さくせうとちゅう"
        name="ふわーりあーりあん と申します！！！！！"
        career={["マイコンカー", "Web Dev(フルスタックになりたい)"]}
        links={[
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
        ]}
        birthdate="2006/10/18"
      />
      <section className="achievements">じっせき</section>
    </main>
  );
}

export default App;
