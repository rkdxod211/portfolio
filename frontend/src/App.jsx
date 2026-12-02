import React, { useState, useEffect, useRef, useCallback } from 'react';
import TopNav from './components/TopNav';
import Home from './pages/Home';
import About from './pages/About';
import Interests from './pages/Interests';
import Projects from './pages/Projects';
import Research from './pages/Research';
import Experience from './pages/Experience';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Loader from './components/Loader';
import './style.css';
import { getToken, setToken } from './adminApi';
import { fetchAssets } from './siteAssets';

const initialDatabase = {
    about: {
        interests: '',
        tools: {}
    },
    experience: {
        clubs: [],
        work: []
    },
    contact: [],
    projects: [],
    research: [],
    education: []
};

// Research list, or [] if it can't be loaded so the rest of the site still renders.
async function fetchResearch() {
    try {
        const res = await fetch('/api/content/research');
        const data = res.ok ? await res.json() : [];
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

export default function App() {
    const [currentPage, setCurrentPage] = useState(0);
    const [viewMode, setViewMode] = useState('portfolio'); 
    const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getToken()));
    const [database, setDatabase] = useState(initialDatabase);
    const [loading, setLoading] = useState(true);
    const [assets, setAssets] = useState(null); // server values { key: url | null }; null until loaded
    const ready = !loading && assets !== null;
    const [loaderGone, setLoaderGone] = useState(false);
    const [loadedCount, setLoadedCount] = useState(0); // requests finished, for the loading screen
    const LOAD_STEPS = 7;
    const hideLoader = useCallback(() => setLoaderGone(true), []);
    const scrollContainerRef = useRef(null);
    const pages = ['home', 'about', 'interests', 'projects', 'research', 'experience', 'contact'];

    useEffect(() => {
        fetchAssets().then(a => { setLoadedCount(c => c + 1); setAssets(a); });
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                
                const track = (promise) => promise.finally(() => setLoadedCount(c => c + 1));
                const [aboutRes, experienceRes, contactRes, projectsRes, educationRes, research] = await Promise.all([
                    track(fetch('/api/content/about')),
                    track(fetch('/api/content/experience')),
                    track(fetch('/api/content/contact')),
                    track(fetch('/api/projects')),
                    track(fetch('/api/content/education')),
                    track(fetchResearch())
                ]);

                const about = await aboutRes.json();
                const experience = await experienceRes.json();
                const contact = await contactRes.json();
                const projects = await projectsRes.json();
                const education = await educationRes.json();

                setDatabase(prevDatabase => ({
                    ...prevDatabase,
                    about,
                    experience,
                    contact,
                    projects,
                    research,
                    education
                }));

                setLoading(false);
            } catch (error) {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container || viewMode !== 'portfolio') return;

        // The active section is the last one whose top has passed the middle of
        // the screen, so long sections (e.g. Research) stay active while reading them.
        const handleScroll = () => {
            const middle = container.scrollTop + container.clientHeight / 2;
            const sections = container.querySelectorAll('.page-section');
            let active = 0;
            sections.forEach((section, index) => {
                if (section.offsetTop <= middle) active = index;
            });
            setCurrentPage(active);
        };

        handleScroll();
        container.addEventListener('scroll', handleScroll);
        return () => container.removeEventListener('scroll', handleScroll);
        // `ready`: the scroll container only exists once the loading screen is gone.
    }, [viewMode, ready]);

    const scrollToPage = (pageIndex) => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const sections = container.querySelectorAll('.page-section');
        if (sections[pageIndex]) {
            setCurrentPage(pageIndex);
            const targetSection = sections[pageIndex];
            container.scrollTo({
                top: targetSection.offsetTop,
                behavior: 'smooth'
            });
        }
    };

    // Jump (no smooth scroll) back to the first page, like a fresh load.
    const jumpHome = () => {
        const container = scrollContainerRef.current;
        if (!container) return;
        setCurrentPage(0);
        container.scrollTo({ top: 0, behavior: 'instant' });
    };

    const scrollToNext = () => {
        if (currentPage < pages.length - 1) {
            scrollToPage(currentPage + 1);
        }
    };

    const handleAdminClick = () => {
        if (isAuthenticated) {
            setViewMode('admin');
        } else {
            setViewMode('login');
        }
    };

    const handleLogin = () => {
        setIsAuthenticated(true);
        setViewMode('admin');
    };

    const handleLogout = () => {
        setToken(null);
        setIsAuthenticated(false);
        setViewMode('portfolio');
        setCurrentPage(0);
    };

    const handleBackToSite = async () => {
        try {
            const [aboutRes, experienceRes, contactRes, projectsRes, research] = await Promise.all([
                fetch('/api/content/about'),
                fetch('/api/content/experience'),
                fetch('/api/content/contact'),
                fetch('/api/projects'),
                fetchResearch()
            ]);

            const about = await aboutRes.json();
            const experience = await experienceRes.json();
            const contact = await contactRes.json();
            const projects = await projectsRes.json();

            setDatabase(prevDatabase => ({
                ...prevDatabase,
                about,
                experience,
                contact,
                projects,
                research
            }));
        } catch (error) {
        }
        
        setViewMode('portfolio');
    };

    const handleUpdateDatabase = (newData) => {
        setDatabase(newData);
    };

    const loader = !loaderGone && (
        <Loader
            progress={Math.min(1, loadedCount / LOAD_STEPS)}
            ready={ready}
            onDone={hideLoader}
        />
    );

    // Same wrapper as the site below, so the loader stays mounted when data arrives.
    if (!ready) return <div className="app-container">{loader}</div>;

    if (viewMode === 'login') {
        return <Login onLogin={handleLogin} onClose={handleBackToSite} />;
    }

    if (viewMode === 'admin') {
        return (
            <Admin 
                database={database} 
                assets={assets}
                onAssetsChange={setAssets}
                onUpdateDatabase={handleUpdateDatabase}
                onLogout={handleLogout}
                onBackToSite={handleBackToSite}
            />
        );
    }

    // Bouncing "next section" arrow, shown only on the current section.
    const indicator = (index) => currentPage === index && (
        <div className="scroll-indicator" onClick={scrollToNext}>
            <span style={{ fontSize: '48px' }}>⌄</span>
        </div>
    );

    return (
        <div className="app-container">
            {loader}
            <TopNav 
                currentPage={currentPage} 
                scrollToPage={scrollToPage}
                onHome={jumpHome}
                pages={pages}
                onAdminClick={handleAdminClick}
                profileSrc={assets.profile || null}
            />
            <div className="main-content">
                <div className="scroll-container" ref={scrollContainerRef}>
                    <div className="page-section">
                        <Home />
                        {indicator(0)}
                    </div>
                    <div className="page-section">
                        <About database={database} />
                        {indicator(1)}
                    </div>
                    <Interests />
                    <div className="page-section projects-section">
                        <Projects database={database} />
                        {indicator(3)}
                    </div>
                    <div className="page-section">
                        <Research database={database} />
                        {indicator(4)}
                    </div>
                    <div className="page-section">
                        <Experience database={database} resumeUrl={assets.resume || null} />
                        {indicator(5)}
                    </div>
                    <div className="page-section">
                        <Contact database={database} onBackToTop={() => scrollToPage(0)} />
                    </div>
                </div>
            </div>
        </div>
    );
}