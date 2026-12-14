"""Idempotent seed script to populate existing portfolio data into the database."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from backend.database.connection import SessionLocal
from backend.models import (
    Achievement,
    Education,
    PortfolioCounter,
    Profile,
    Project,
    Service,
    Skill,
    SocialLink,
    WebsiteSettings,
)


def seed() -> None:
    db = SessionLocal()
    try:
        if not db.query(Profile).first():
            db.add(Profile(
                full_name="Mijanur Rahman",
                brand_name="Mijanur.",
                greeting="Assalamu Alaikum!",
                hero_roles=[
                    "Web Developer & Cyber Security Enthusiast",
                    "CSE Undergraduate @ UAP",
                    "Graphic Designer & Problem Solver",
                ],
                availability_text="Open to Opportunities • Dhaka, BD",
                hero_image_1_url="assets/images/profile-black-bg.png",
                hero_image_2_url="assets/images/profile pic-2.png",
                about_image_url="assets/images/pic-2.jpg",
                motto="Put your trust in Allah in any situation, and keep trying.",
                bio="I am a passionate Computer Science & Engineering undergraduate focused on building clean web interfaces, structured software systems, and strengthening my expertise in cybersecurity and competitive programming.",
                birthday="1 February",
                university="University of Asia Pacific (UAP)",
                cv_url="https://docs.google.com/document/d/1YxKCZ8CWDhDVR61m4kD_e7qriwVv_V5tiO6u9AnFTmA/edit?usp=sharing",
            ))

        if db.query(Education).count() == 0:
            db.add_all([
                Education(degree="B.Sc. in Computer Science and Engineering (CSE)", institution="University of Asia Pacific (UAP), Dhaka", period="2023 – Present", description="Pursuing undergraduate studies in CSE with active involvement in software projects, DBMS, digital logic design, competitive programming, and the UAP Cyber Security Club.", display_order=1),
                Education(degree="Higher Secondary Certificate (HSC)", institution="Government Science College, Dhaka", period="2019 – 2020", description="Dedicated to science, technology, and foundational engineering at the higher secondary level.", display_order=2),
                Education(degree="Secondary School Certificate (SSC)", institution="Burirchar Shaheed Ali Ahmed Memorial High School", period="2017 – 2018", description="Completed secondary education in Hatiya Upazila, building core analytical and science foundations.", display_order=3),
                Education(degree="Junior School Certificate (JSC)", institution="Burirchar Shaheed Ali Ahmed Memorial High School", period="2016", description="Completed junior secondary education with strong performance in mathematics and general science.", display_order=4),
                Education(degree="Primary School Education", institution="Sagpriya Government Primary School", period="2007 – 2013", description="My academic roots—where curiosity, discipline, and foundational learning began.", display_order=5),
            ])

        if db.query(Skill).count() == 0:
            db.add_all([
                Skill(name="Graphic Design", description="UI visuals, banners, branding creatives, and clean layouts.", category="design", is_pill=False, display_order=1),
                Skill(name="MySQL & Database Design", description="Relational schemas, ER modeling, queries, and DBMS architecture.", category="database", is_pill=False, display_order=2),
                Skill(name="C & C++", description="Core programming, data structures, and competitive problem solving.", category="programming", is_pill=False, display_order=3),
                Skill(name="Java (OOP)", description="Object-oriented design and structured desktop/academic apps.", category="programming", is_pill=False, display_order=4),
                Skill(name="HTML5 & CSS3", description="Responsive, accessible, and modern web interfaces.", category="web", is_pill=False, display_order=5),
                Skill(name="Python", description="Scripting, automation fundamentals, and algorithmic practice.", category="programming", is_pill=False, display_order=6),
                Skill(name="Cyber Security", category="tool", is_pill=True, display_order=7),
                Skill(name="JavaScript", category="tool", is_pill=True, display_order=8),
                Skill(name="Bootstrap", category="tool", is_pill=True, display_order=9),
                Skill(name="Competitive Programming", category="tool", is_pill=True, display_order=10),
                Skill(name="LaTeX / Overleaf", category="tool", is_pill=True, display_order=11),
                Skill(name="Git & GitHub", category="tool", is_pill=True, display_order=12),
            ])

        if db.query(Project).count() == 0:
            db.add_all([
                Project(title="Database Management System for Private Universities in Bangladesh", description="Structured relational database design managing student records, courses, faculty, and academic operations efficiently.", tags=["MySQL", "DBMS", "ER Modeling"], image_url="assets/images/Project-1.png", project_url="https://docs.google.com/document/d/1fA-yueHjmOHvwGGtvftopDVcVgZijMdJcrcz7PDKcbo/edit?tab=t.0", link_label="View Documentation", display_order=1),
                Project(title="Digital Logic Design Project", description="Practical combinational and sequential logic circuit implementation demonstrating Boolean optimization and hardware behavior.", tags=["Digital Logic", "Circuit Design"], image_url="assets/images/Project-2.png", project_url="https://drive.google.com/file/d/1--MopT-8S0htNVaSD0c3IdeZycYh0E-9/view?usp=sharing", link_label="View Project File", display_order=2),
                Project(title="Personal Portfolio Website", description="Responsive dark-themed personal portfolio featuring an interactive gallery lightbox and AI assistant widget.", tags=["HTML5", "CSS3", "Bootstrap"], image_url="assets/images/Project-3.png", project_url="https://sowr0v.github.io/110/", link_label="Live Site", display_order=3),
            ])

        if db.query(Achievement).count() == 0:
            db.add_all([
                Achievement(title="BCS ICT Fest 2025", tag="ICT Fest • 2025", category="certificate", image_url="assets/images/BCS Certificate.png", display_order=1),
                Achievement(title="Hands-on Overleaf and LaTeX", tag="Technical Writing", category="certificate", image_url="assets/images/Overleaf.png", display_order=2),
                Achievement(title="Cyber Security Workshop", tag="Workshop", category="workshop", image_url="assets/images/Cyber programme.jpg", display_order=3),
                Achievement(title="Cyber Security Club Member", tag="Community", category="workshop", image_url="assets/images/Cyber Security .jpg", display_order=4),
                Achievement(title="Spoken English Course", tag="Communication", category="certificate", image_url="assets/images/Spoken.png", display_order=5),
                Achievement(title="Personal Leadership Course", tag="Soft Skills", category="certificate", image_url="assets/images/Leadership.png", display_order=6),
            ])

        if db.query(Service).count() == 0:
            db.add_all([
                Service(title="Cyber Security", description="Active UAP Cyber Security Club contributor exploring security fundamentals and safe systems.", icon_class="flaticon-analysis", link_url="https://cybersecurity.uap-bd.edu/team.php", display_order=1),
                Service(title="Graphic Design", description="Crafting clean brand visuals, banners, and presentation layouts with strong visual hierarchy.", icon_class="flaticon-flasks", link_url="https://www.canva.com/design/DAG2PlFmdOk/X6yW3XfN2MZ7IMu9IurriA/edit", display_order=2),
                Service(title="Web Development", description="Designing and coding responsive websites with HTML5, CSS3, Bootstrap, and JavaScript.", icon_class="flaticon-ideas", link_url="https://sowr0v.github.io/110/", display_order=3),
                Service(title="App Development", description="Building structured object-oriented Java applications focused on real usability.", icon_class="flaticon-analysis", link_url="#projects-section", display_order=4),
                Service(title="Competitive Programming", description="Practicing algorithmic thinking, data structures, and problem solving in C and C++.", icon_class="flaticon-flasks", link_url="https://codeforces.com/profile/mijanur.rahman", display_order=5),
                Service(title="Leadership & Teamwork", description="Coordinating academic project teams, technical events, and collaborative workflows.", icon_class="flaticon-ideas", link_url="#achievements-section", display_order=6),
            ])

        if db.query(PortfolioCounter).count() == 0:
            db.add_all([
                PortfolioCounter(label="Awards & Honors", target_value=3, display_order=1),
                PortfolioCounter(label="Completed Projects", target_value=12, display_order=2),
                PortfolioCounter(label="Happy Clients", target_value=23, display_order=3),
                PortfolioCounter(label="Total Works", target_value=75, display_order=4),
            ])

        if db.query(SocialLink).count() == 0:
            db.add_all([
                SocialLink(platform="GitHub", handle="@sowr0v", url="https://github.com/sowr0v", icon_class="icon-github", display_order=1),
                SocialLink(platform="Codeforces", handle="mijanur.rahman", url="https://codeforces.com/profile/mijanur.rahman", icon_class="icon-globe", display_order=2),
                SocialLink(platform="YouTube", handle="@LearnWithSowrov", url="https://www.youtube.com/@LearnWithSowrov", icon_class="icon-youtube", display_order=3),
                SocialLink(platform="Facebook", handle="Mijanur Rahman", url="https://www.facebook.com/share/17rEuHXcgA/", icon_class="icon-facebook", display_order=4),
                SocialLink(platform="Instagram", handle="@s0wrov", url="https://www.instagram.com/s0wrov", icon_class="icon-instagram", display_order=5),
            ])

        if not db.query(WebsiteSettings).first():
            db.add(WebsiteSettings(
                site_title="Mijanur Rahman — Web Developer & Cyber Security Enthusiast",
                meta_description="Portfolio of Mijanur Rahman (Sowrov) — CSE Student at University of Asia Pacific, Web Developer, Graphic Designer, and Cyber Security Enthusiast.",
                seo_keywords="Mijanur Rahman, Sowrov, UAP, CSE, Web Developer, Cyber Security, Portfolio",
                contact_email="23201110@uap-bd.edu",
                contact_phone="+880 1635-070125",
                address="Monipuripara, Farmgate, Dhaka-1215",
                map_url="https://www.google.com/maps/search/?api=1&query=Monipuripara,Farmgate,Dhaka-1215",
                footer_text="© 2026 Mijanur Rahman — All Rights Reserved.",
                chatbot_enabled=True,
            ))

        db.commit()
        print("Portfolio data seeded successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
