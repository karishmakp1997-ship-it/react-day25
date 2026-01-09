import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';

/* 1. Introduction to Performance Optimization */
const PerformanceIntro = () => (
  <section>
    <h2>1. Why Performance Optimization Matters</h2>
    <p>Performance optimization prevents unnecessary re-renders, reduces load times, improves SEO, and lowers server costs in React apps. [web:9][web:12]</p>
    <p>Large apps with deep trees suffer from cascading re-renders; tools like React.memo fix this.</p>
  </section>
);

/* 2-3. React DevTools Setup & Identify Issues */
const DevToolsDemo = () => (
  <section>
    <h2>2-3. React DevTools Profiling</h2>
    <p>Install React DevTools Chrome extension → Profiler tab → Record → Interact → See flamegraph for slow components/re-renders. [web:15][web:11]</p>
    <p>Below demo: Open Profiler, click "Bad Counter" (re-renders all), then "Optimized Counter" (no extra renders).</p>
  </section>
);

/* 4-5. React.memo Basic & Props */
const Child = ({ count, onIncrement }) => (
  <div style={{ padding: '10px', border: '1px solid #ccc', margin: '5px 0' }}>
    Child Rendered! Count: {count}
    <button onClick={onIncrement}>Child Inc</button>
  </div>
);

const MemoChild = React.memo(Child);

const MemoDemo = () => {
  const [count, setCount] = useState(0);
  const [other, setOther] = useState(0);
  const badInc = () => setCount(c => c + 1); // New fn each render

  const goodInc = useCallback(() => setCount(c => c + 1), []);

  return (
    <section>
      <h2>4-5. React.memo</h2>
      <p>MemoChild skips re-render if props same (shallow compare). [web:12]</p>
      <div>
        <p>Parent Count: {count} | Other: {other}</p>
        <button onClick={() => setCount(c => c + 1)}>Inc Count</button>
        <button onClick={() => setOther(o => o + 1)}>Inc Other</button>
        {/* Bad: re-renders always */}
        <Child count={count} onIncrement={badInc} />
        {/* Good: skips if props unchanged */}
        <MemoChild count={count} onIncrement={goodInc} />
      </div>
    </section>
  );
};

/* 6-7. useMemo Basic & Dependencies */
const ExpensiveCalc = ({ num }) => {
  const expensive = useMemo(() => {
    console.log('Expensive calc...');
    let result = 0;
    for (let i = 0; i < 10000000; i++) result += Math.sin(i) * num;
    return result.toFixed(2);
  }, [num]); // Recalc only if num changes

  return (
    <section>
      <h2>6-7. useMemo</h2>
      <p>Caches expensive ops; deps control recalc. [web:12][web:10]</p>
      <input type="number" defaultValue={1} onChange={e => {/* controlled in parent */}} />
      <p>Result: {expensive}</p>
    </section>
  );
};

/* 8-10. useCallback Basic, Deps, Avoid Inline */
const CallbackDemo = () => {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');

  // Bad inline: new fn each render
  const badHandler = () => console.log('Bad:', name);

  const goodHandler = useCallback((e) => {
    console.log('Good:', name);
  }, [name]); // Updates if name changes

  return (
    <section>
      <h2>8-10. useCallback & Avoid Inline</h2>
      <p>Memoizes fns for children/memo deps. [web:14][web:10]</p>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Name" />
      <button onClick={badHandler}>Bad Inline</button>
      <MemoChild count={count} onIncrement={goodHandler} />
      <button onClick={() => setCount(c => c + 1)}>Inc</button>
    </section>
  );
};

/* 11. Component Profiling */
const ProfileDemo = () => {
  const [count, setCount] = useState(0);
  return (
    <section>
      <h2>11. Profiling Before/After</h2>
      <p>Profile: Bad re-renders subtree; Good memoized. [web:15]</p>
      <div>
        <button onClick={() => setCount(c => c + 1)}>Inc {count}</button>
        <MemoChild count={count} onIncrement={() => {}} />
      </div>
    </section>
  );
};

/* 12-13. Pure Fns + Combine All */
const PureDemo = () => {
  const fib = useCallback((n) => {
    if (n < 2) return n;
    return fib(n-1) + fib(n-2);
  }, []);

  const memoFib = useMemo(() => fib(35), [fib]);

  return (
    <section>
      <h2>12-13. Pure Fns + Full Optimization</h2>
      <p>Combine memo/useMemo/useCallback for max perf. Pure fns predictable. [web:12]</p>
      <p>Fib(35): {memoFib}</p>
    </section>
  );
};

/* Mini Project 1: List Filtering with useMemo */
const MiniProject1 = () => {
  const [list, setList] = useState(Array.from({length: 1000}, (_, i) => `Item ${i}`));
  const [filter, setFilter] = useState('');

  const filteredList = useMemo(() => 
    list.filter(item => item.toLowerCase().includes(filter.toLowerCase())),
    [list, filter]
  );

  return (
    <section>
      <h2>Mini 1: Memoized List Filter</h2>
      <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter..." />
      <ul style={{maxHeight: '200px', overflow: 'auto'}}>
        {filteredList.slice(0, 50).map((item, i) => <li key={i}>{item}</li>)}
      </ul>
      <p>Filtered: {filteredList.length} / {list.length} (Memoized!)</p>
    </section>
  );
};

/* Mini Project 2: Counter with Memo Button */
const MemoButton = React.memo(({ onInc, count }) => {
  console.log('Button render');
  return <button onClick={onInc}>Inc Shared: {count}</button>;
});

const MiniProject2 = () => {
  const [count1, setCount1] = useState(0);
  const [count2, setCount2] = useState(0);
  const [other, setOther] = useState(0);

  const inc1 = useCallback(() => setCount1(c => c + 1), []);
  const inc2 = useCallback(() => setCount2(c => c + 1), []);

  return (
    <section>
      <h2>Mini 2: Memo Button Counter</h2>
      <p>Buttons memoized - don't re-render on other changes.</p>
      <div>
        Counter1: {count1} <MemoButton onInc={inc1} count={count1} />
        <br />
        Counter2: {count2} <MemoButton onInc={inc2} count={count2} />
        <br />
        <button onClick={() => setOther(o => o + 1)}>Other: {other}</button>
      </div>
    </section>
  );
};

/* Mini Project 3: Search Suggestions */
const MiniProject3 = () => {
  const suggestions = useMemo(() => [
    'React.memo', 'useMemo', 'useCallback', 'Profiler', 'Performance', 'Optimization',
    'DevTools', 'Re-renders', 'Dependencies', 'Pure functions'
  ], []);

  const [query, setQuery] = useState('');
  const filtered = useMemo(() =>
    suggestions.filter(s => s.toLowerCase().includes(query.toLowerCase())),
    [query, suggestions]
  );

  return (
    <section>
      <h2>Mini 3: Optimized Search Suggestions</h2>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search..." />
      <ul>
        {filtered.map((s, i) => <li key={i}>{s}</li>)}
      </ul>
    </section>
  );
};

/* Mini Project 4: Expensive Calc App */
const MiniProject4 = () => {
  const [num, setNum] = useState(1000);
  const [heavy, setHeavy] = useState(false);

  const result = useMemo(() => {
    console.log('Heavy calc...');
    let sum = 0;
    for (let i = 0; i < num; i++) {
      sum += Math.sqrt(i) * Math.random();
    }
    return sum.toFixed(2);
  }, [num]);

  return (
    <section>
      <h2>Mini 4: Expensive Calculation</h2>
      <label>Loops: <input type="range" min="1000" max="50000" value={num} onChange={e => setNum(+e.target.value)} /></label>
      <p>{num.toLocaleString()}</p>
      <p>Result: {result}</p>
      <button onClick={() => setHeavy(!heavy)}>Toggle Heavy: {heavy ? 'ON' : 'OFF'}</button>
    </section>
  );
};

const App = () => {
  const [activeTab, setActiveTab] = useState('intro');

  const tabs = [
    { id: 'intro', label: '1. Intro', comp: <PerformanceIntro /> },
    { id: 'devtools', label: '2-3. DevTools', comp: <DevToolsDemo /> },
    { id: 'memo', label: '4-5. React.memo', comp: <MemoDemo /> },
    { id: 'usememo', label: '6-7. useMemo', comp: <ExpensiveCalc /> },
    { id: 'callback', label: '8-10. useCallback', comp: <CallbackDemo /> },
    { id: 'profile', label: '11. Profiling', comp: <ProfileDemo /> },
    { id: 'pure', label: '12-13. Combined', comp: <PureDemo /> },
    { id: 'mp1', label: 'Mini 1: Filter', comp: <MiniProject1 /> },
    { id: 'mp2', label: 'Mini 2: Counter', comp: <MiniProject2 /> },
    { id: 'mp3', label: 'Mini 3: Search', comp: <MiniProject3 /> },
    { id: 'mp4', label: 'Mini 4: Calc', comp: <MiniProject4 /> },
  ];

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>React Performance Optimization - All Tasks + Minis</h1>
      <p>Open React DevTools Profiler to see optimizations live! [web:15]</p>
      <nav style={{ marginBottom: '20px' }}>
        {tabs.map(({ id, label }) => (
          <button key={id} onClick={() => setActiveTab(id)} style={{ margin: '5px' }}>
            {label}
          </button>
        ))}
      </nav>
      <main>{tabs.find(t => t.id === activeTab)?.comp}</main>
    </div>
  );
};

export default App;
