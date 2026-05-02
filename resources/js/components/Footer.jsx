import React from 'react';
import { Dumbbell } from 'lucide-react';
import '../../sass/styles/Footer.scss';

function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-main">
                <div className="footer-brand">
                    <div className="footer-logo">
                        <Dumbbell size={22} strokeWidth={2.2} aria-hidden="true" />
                    </div>
                    <div>
                        <h3>FitGear</h3>
                        <p>Your trusted partner for premium gym equipment and fitness gear.</p>
                    </div>
                </div>

                <div className="footer-columns">
                    <div className="footer-column">
                        <h4>Shop</h4>
                        <ul>
                            <li><a href="/products?category=1">Strength Equipment</a></li>
                            <li><a href="/products?category=2">Cardio Equipment</a></li>
                            <li><a href="/products?category=3">Fitness Accessories</a></li>
                        </ul>
                    </div>

                    <div className="footer-column">
                        <h4>Customer Service</h4>
                        <ul>
                            <li><a href="#">Contact Us</a></li>
                            <li><a href="#">Shipping Info</a></li>
                            <li><a href="#">Returns</a></li>
                        </ul>
                    </div>

                    <div className="footer-column">
                        <h4>About</h4>
                        <ul>
                            <li><a href="#">About FitGear</a></li>
                            <li><a href="#">Terms &amp; Conditions</a></li>
                            <li><a href="#">Privacy Policy</a></li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; {currentYear} FitGear. All rights reserved.</p>
            </div>
        </footer>
    );
}

export default Footer;

