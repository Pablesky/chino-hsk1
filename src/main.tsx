import { render } from 'preact';
import './styles.css';
import { App } from './app';
import { loadState } from './lib/store';

loadState().then(() => render(<App />, document.getElementById('app')!));
