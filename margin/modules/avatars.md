---
pageClass: margin-scoped-guide
---
<script setup>
import MarginGuidePreview from '../../.vitepress/theme/MarginGuidePreview.vue'
</script>

# Avatars

`.ref-avatar` initials in tables and profile.

<MarginGuidePreview label="Live classes">
<div class="margin">
  <article class="mg-card">
    <div class="mg-card-head">
      <div>
        <h3>Profile</h3>
        <small>Sidebar account row with .ref-avatar</small>
      </div>
    </div>
    <div class="mg-profile">
      <span class="ref-avatar" aria-hidden="true">NZ</span>
      <div>
        <strong>Nizam</strong>
        <small>Owner · Brazos Air (demo)</small>
      </div>
      <button type="button" class="mg-ghost" aria-label="Account options">…</button>
    </div>
  </article>
  <article class="mg-card">
    <div class="mg-card-head">
      <div>
        <h3>Technicians</h3>
        <small>Hours variance, callbacks and margin with .ref-avatar.small</small>
      </div>
    </div>
    <div class="ref-table-scroll">
      <table>
        <thead>
          <tr>
            <th>Technician</th>
            <th>Role</th>
            <th class="number">Jobs</th>
            <th class="number">Hours vs estimate</th>
            <th class="number">Callbacks</th>
            <th>Margin</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><span class="ref-avatar small" aria-hidden="true">MW</span>Marcus Webb</td>
            <td>Install lead</td>
            <td class="number">34</td>
            <td class="number pink">+18%</td>
            <td class="number">2</td>
            <td><span class="mg-marginbar"><i style="width: 78%"></i></span>31.2%</td>
          </tr>
          <tr>
            <td><span class="ref-avatar small" aria-hidden="true">PN</span>Priya Nair</td>
            <td>Senior tech</td>
            <td class="number">29</td>
            <td class="number pink">+4%</td>
            <td class="number">1</td>
            <td><span class="mg-marginbar"><i style="width: 94.5%"></i></span>37.8%</td>
          </tr>
          <tr>
            <td><span class="ref-avatar small" aria-hidden="true">SO</span>Sam Okafor</td>
            <td>Senior tech</td>
            <td class="number">19</td>
            <td class="number">-2%</td>
            <td class="number">0</td>
            <td><span class="mg-marginbar"><i style="width: 99%"></i></span>39.6%</td>
          </tr>
        </tbody>
      </table>
    </div>
  </article>
</div>
</MarginGuidePreview>

```html
<!-- Add .lab-dark on .margin for the dark surface -->
<div class="margin">
  <article class="mg-card">
    <div class="mg-card-head">
      <div>
        <h3>Profile</h3>
        <small>Sidebar account row with .ref-avatar</small>
      </div>
    </div>
    <div class="mg-profile">
      <span class="ref-avatar" aria-hidden="true">NZ</span>
      <div>
        <strong>Nizam</strong>
        <small>Owner · Brazos Air (demo)</small>
      </div>
      <button type="button" class="mg-ghost" aria-label="Account options">
        …
      </button>
    </div>
  </article>

  <article class="mg-card">
    <div class="mg-card-head">
      <div>
        <h3>Technicians</h3>
        <small>Hours variance, callbacks and margin with .ref-avatar.small</small>
      </div>
    </div>
    <div class="ref-table-scroll">
      <table>
        <thead>
          <tr>
            <th>Technician</th>
            <th>Role</th>
            <th class="number">Jobs</th>
            <th class="number">Hours vs estimate</th>
            <th class="number">Callbacks</th>
            <th>Margin</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <span class="ref-avatar small" aria-hidden="true">MW</span>
              Marcus Webb
            </td>
            <td>Install lead</td>
            <td class="number">34</td>
            <td class="number pink">+18%</td>
            <td class="number">2</td>
            <td>
              <span class="mg-marginbar"><i style="width: 78%"></i></span>31.2%
            </td>
          </tr>
          <tr>
            <td>
              <span class="ref-avatar small" aria-hidden="true">PN</span>
              Priya Nair
            </td>
            <td>Senior tech</td>
            <td class="number">29</td>
            <td class="number pink">+4%</td>
            <td class="number">1</td>
            <td>
              <span class="mg-marginbar"><i style="width: 94.5%"></i></span>37.8%
            </td>
          </tr>
          <tr>
            <td>
              <span class="ref-avatar small" aria-hidden="true">SO</span>
              Sam Okafor
            </td>
            <td>Senior tech</td>
            <td class="number">19</td>
            <td class="number">-2%</td>
            <td class="number">0</td>
            <td>
              <span class="mg-marginbar"><i style="width: 99%"></i></span>39.6%
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </article>
</div>
```


## Usage

Fictitious sample data only. Wire your own API, authorization, and persistence before production.

## Accessibility

Test keyboard focus, visible rings (`outline: 2px solid #6389ea; outline-offset: 3px`), and `prefers-reduced-motion` alongside light and dark previews.
