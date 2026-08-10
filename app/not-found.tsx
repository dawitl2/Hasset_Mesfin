import Link from "next/link";
import { Header } from "./components/Header";

export default function NotFound() { return <main className="not-found"><Header /><div><span>404</span><h1>Lost between<br /><em>the frames?</em></h1><p>The page you&apos;re looking for has moved or never stepped into the light.</p><Link className="button button--gold" href="/">Return home <b>→</b></Link></div></main>; }
