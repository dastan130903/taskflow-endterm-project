import {Link} from 'react-router-dom';
export default function Offline(){return <section className="panel" style={{padding:40,maxWidth:650,margin:'60px auto',textAlign:'center'}}><h1>You're offline.</h1><p>The requested resource is not available in the offline cache. Cached pages can still open.</p><Link className="button primary" to="/">Go home</Link></section>}
