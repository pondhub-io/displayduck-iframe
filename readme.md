<a id="readme-top"></a>

<div align="center">

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]

</div>


<br />
<div align="center">
  <a href="https://github.com/pondhub-io/displayduck-pack-iframe">
    <img src="logo.png" alt="Logo" width="80" height="80">
  </a>

  <h3 align="center">DisplayDuck iFrame</h3>

  <p align="center">
    Display any web page or web app inside a widget.
  </p>
</div>

---

## About
DisplayDuck iFrame embeds a web page or web app in a widget. Pages that reject embedding through their security policy are reported in the widget instead of leaving a blank frame.

<p align="right">(<a href="#readme-top">back to top</a>)</p>


## Getting Started
Run these commands from this directory:

```bash
npm install
npm run build
```

Use `npm run development` while editing to rebuild the pack automatically.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Configurable options
| Setting | Type | Configurable Values | Default Value |
|---|---|---|---|
| URL | `string` | any embeddable URL | `https://www.google.com` |
| Refresh interval | `number` | seconds; `0` disables refreshing | `0` |

The embedded page must allow framing in its response headers. The widget is available on all platforms.

<p align="right">(<a href="#readme-top">back to top</a>)</p>


## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion, please fork the repo and create a pull request. You can also open an issue with the tag "enhancement".

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Contributors:

<a href="https://github.com/pondhub-io/displayduck-pack-iframe/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=pondhub-io/displayduck-pack-iframe" />
</a>


<p align="right">(<a href="#readme-top">back to top</a>)</p>


[contributors-shield]: https://img.shields.io/github/contributors/pondhub-io/displayduck-pack-iframe.svg
[contributors-url]: https://github.com/pondhub-io/displayduck-pack-iframe/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/pondhub-io/displayduck-pack-iframe
[forks-url]: https://github.com/pondhub-io/displayduck-pack-iframe/network/members
[stars-shield]: https://img.shields.io/github/stars/pondhub-io/displayduck-pack-iframe
[stars-url]: https://github.com/othneildrew/Best-README-Template/stargazers
[issues-shield]: https://img.shields.io/github/issues/pondhub-io/displayduck-pack-iframe
[issues-url]: https://github.com/othneildrew/Best-README-Template/issues
