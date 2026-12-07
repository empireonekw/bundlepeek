import { Link } from 'react-router-dom';
import { store } from '../config/store';

export default function SizeGuide() {
  return (
    <div className="container narrow section legal">
      <h1>Size Guide</h1>
      <p className="lead">Unstitched suits come as fabric for your tailor. Ready-to-wear (stitched) items follow the measurements below.</p>
      <p className="muted">All measurements are body measurements in inches. If you’re between two sizes, choose the larger one.</p>

      <h2>Women’s ready-to-wear (kurti, pret)</h2>
      <table>
        <thead><tr><th>Size</th><th>Chest</th><th>Waist</th><th>Hip</th><th>Shirt length</th></tr></thead>
        <tbody>
          <tr><td>XS</td><td>34</td><td>28</td><td>36</td><td>38</td></tr>
          <tr><td>S</td><td>36</td><td>30</td><td>38</td><td>39</td></tr>
          <tr><td>M</td><td>38</td><td>32</td><td>40</td><td>40</td></tr>
          <tr><td>L</td><td>40</td><td>34</td><td>42</td><td>41</td></tr>
          <tr><td>XL</td><td>42</td><td>36</td><td>44</td><td>42</td></tr>
        </tbody>
      </table>

      <h2>Men’s kurta and shalwar kameez</h2>
      <table>
        <thead><tr><th>Size</th><th>Chest</th><th>Shoulder</th><th>Kurta length</th><th>Sleeve</th></tr></thead>
        <tbody>
          <tr><td>S</td><td>40</td><td>17.5</td><td>39</td><td>23.5</td></tr>
          <tr><td>M</td><td>42</td><td>18</td><td>40</td><td>24</td></tr>
          <tr><td>L</td><td>44</td><td>18.5</td><td>41</td><td>24.5</td></tr>
          <tr><td>XL</td><td>46</td><td>19</td><td>42</td><td>25</td></tr>
        </tbody>
      </table>

      <h2>Kids</h2>
      <table>
        <thead><tr><th>Age</th><th>Chest</th><th>Kurta length</th></tr></thead>
        <tbody>
          <tr><td>3–4 years</td><td>24</td><td>22</td></tr>
          <tr><td>5–6 years</td><td>26</td><td>25</td></tr>
          <tr><td>7–8 years</td><td>28</td><td>28</td></tr>
          <tr><td>9–10 years</td><td>30</td><td>31</td></tr>
        </tbody>
      </table>

      <h2>Unstitched fabric</h2>
      <p>Each product lists the fabric length for shirt, dupatta and trouser. Most unstitched suits have enough fabric for sizes up to XL.</p>

      <p>Wrong size? Stitched items can be <Link to="/refund-policy">exchanged within {store.returnWindowDays} days</Link> if they are unworn with tags attached.
        Need help choosing? <Link to="/contact">Contact us</Link>.</p>
    </div>
  );
}
