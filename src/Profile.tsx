import { getGrade } from "./utils/getGrade";

type ProfileProps = {
  icon: string;
  greet?: string;
  name: string;
  career: string[];
  links?: { image: React.ReactNode; url: string; name: string }[];
  birthdate: string;
};

export function Profile({
  icon,
  greet,
  name,
  career,
  links,
  birthdate,
}: ProfileProps) {
  return (
    <>
      <section className="hero" aria-label="ヒーロー">
        <div className="hero__media" aria-hidden="true">
          <img src={icon} alt="" />
          <div className="hero__veil" />
        </div>
        <div className="hero__content">
          <p className="hero__brand">{name}</p>
          <p className="hero__lede">
            {greet}
            <br />
            {career.join(" と ")}をいじってます。
          </p>
          {links && links.length > 0 && (
            <div className="hero__cta">
              {links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.image}
                  {link.name}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="about" className="section about">
        <div>
          <p className="section__label">About</p>
          <h2 className="section__title">わたしのこと</h2>
          <p className="section__text">
            ものづくりが好きな大学生。マイコンカーで動くものを、
            Web で届くものを、どちらもちゃんとつくれるようになりたいです。
          </p>
        </div>

        <div>
          <dl className="about__facts">
            <div className="about__fact">
              <dt>関心</dt>
              <dd>
                <span className="about__accent">{career.join(" / ")}</span>
              </dd>
            </div>
            <div className="about__fact">
              <dt>学年</dt>
              <dd>{getGrade(birthdate)}</dd>
            </div>
            <div className="about__fact">
              <dt>誕生日</dt>
              <dd>{birthdate}</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
