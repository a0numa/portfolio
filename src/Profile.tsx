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
    <div id="profile">
      <section className="profile">
        <img src={icon} alt="Profile Icon" className="profile-icon" />
        <section className="name">
          {greet}
          <br />
          {name}
        </section>
        <section className="detail">
          <section className="career">{career.join(" / ")}</section>
          <section className="grade">{getGrade(birthdate)}</section>
          <section className="links">
            {links?.map((link, index) => (
              <div key={index}>
                {link.image}
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.name}
                </a>
              </div>
            ))}
          </section>
          <section className="birthdate">誕生日: {birthdate}</section>
        </section>
      </section>
    </div>
  );
}
