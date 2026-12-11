import BoardTabs from './BoardTabs';
import JobsLangSwitch from './JobsLangSwitch';
import s from './jobsLang.module.css';

/** Under the board's heading: Jobs | Athletes, and on the jobs board English | Español. */
export default function BoardSwitches({ tab, lang }: { tab: 'jobs' | 'athletes'; lang?: 'en' | 'es' }) {
  return (
    <div className={s.bar}>
      <BoardTabs current={tab} />
      {lang && <JobsLangSwitch current={lang} />}
    </div>
  );
}
