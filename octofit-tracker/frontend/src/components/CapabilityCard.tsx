import { ReactNode, useEffect, useState } from 'react';

type Props = {
  title: string;
  description: string;
  path: string;
  getJson: <T>(path: string) => Promise<T>;
  dataKey: string;
  emptyText: string;
  renderItem: (item: Record<string, unknown>, index: number) => ReactNode;
};

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; items: Record<string, unknown>[] };

export function CapabilityCard({ title, description, path, getJson, dataKey, emptyText, renderItem }: Props) {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<Record<string, Record<string, unknown>[]>>(path)
      .then((data) => {
        if (active) setState({ status: 'success', items: data[dataKey] ?? [] });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });
    return () => { active = false; };
  }, [path, dataKey, getJson]);

  return <section className="card h-100"><div className="card-body">
    <h2 className="h4">{title}</h2>
    <p>{description}</p>
    {state.status === 'loading' && <p role="status">Loading {title.toLowerCase()}...</p>}
    {state.status === 'error' && <p role="alert">Unable to load {title.toLowerCase()}.</p>}
    {state.status === 'success' && (state.items.length === 0
      ? <p>{emptyText}</p>
      : <ul>{state.items.map((item, index) => <li key={index}>{renderItem(item, index)}</li>)}</ul>)}
  </div></section>;
}
